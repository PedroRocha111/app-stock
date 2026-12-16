-- =====================================================================
-- 0006 — Perfil: apelido, foto, e dados do registo sempre sincronizados
-- Corre depois do 0005_perfil.sql.
-- =====================================================================

begin;

alter table profiles
  add column if not exists last_name text check (last_name is null or char_length(last_name) between 1 and 100),
  add column if not exists avatar_path text;

alter table profiles drop constraint if exists profiles_avatar_path_own;
alter table profiles add constraint profiles_avatar_path_own
  check (avatar_path is null or avatar_path like id::text || '/%');

-- O registo passa a guardar também apelido, nome do negócio e telefone.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  t text := meta ->> 'account_type';
  phone text := nullif(trim(meta ->> 'phone'), '');
begin
  insert into public.profiles (id, full_name, last_name, account_type, business_name, phone, terms_version, terms_accepted_at)
  values (
    new.id,
    nullif(left(trim(meta ->> 'full_name'), 100), ''),
    nullif(left(trim(meta ->> 'last_name'), 100), ''),
    case when t in ('ocasional', 'micro', 'empresa') then t::public.account_type else 'ocasional' end,
    case when t in ('micro', 'empresa') then nullif(left(trim(meta ->> 'business_name'), 120), '') end,
    case when t = 'empresa' and phone ~ '^\+?[0-9 ]{6,20}$' then phone end,
    meta ->> 'terms_version',
    case when meta ? 'terms_version' then now() end
  )
  on conflict (id) do update set
    full_name = coalesce(public.profiles.full_name, excluded.full_name),
    last_name = coalesce(public.profiles.last_name, excluded.last_name),
    account_type = case when public.profiles.full_name is null then excluded.account_type else public.profiles.account_type end,
    business_name = coalesce(public.profiles.business_name, excluded.business_name),
    phone = coalesce(public.profiles.phone, excluded.phone),
    terms_version = coalesce(public.profiles.terms_version, excluded.terms_version),
    terms_accepted_at = coalesce(public.profiles.terms_accepted_at, excluded.terms_accepted_at);
  return new;
end $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Contas criadas antes de o perfil existir ficaram com o perfil vazio.
-- Recupera o nome, o tipo de conta e a aceitação dos termos que foram enviados no registo.
insert into profiles (id) select id from auth.users on conflict (id) do nothing;

update profiles p set
  full_name = coalesce(p.full_name, nullif(left(trim(u.raw_user_meta_data ->> 'full_name'), 100), '')),
  last_name = coalesce(p.last_name, nullif(left(trim(u.raw_user_meta_data ->> 'last_name'), 100), '')),
  account_type = case
    when p.full_name is null and (u.raw_user_meta_data ->> 'account_type') in ('ocasional', 'micro', 'empresa')
      then (u.raw_user_meta_data ->> 'account_type')::account_type
    else p.account_type end,
  terms_version = coalesce(p.terms_version, u.raw_user_meta_data ->> 'terms_version'),
  terms_accepted_at = coalesce(p.terms_accepted_at, case when u.raw_user_meta_data ? 'terms_version' then u.created_at end)
from auth.users u
where u.id = p.id;

commit;
