-- =====================================================================
-- 0005 — Perfil do utilizador, tipo de conta e apagar conta (RGPD)
-- Guardamos só o necessário: nome, tipo de conta e, para negócios,
-- o nome do negócio e um telefone opcional. Sem NIF, morada nem data de nascimento.
-- =====================================================================

begin;

create type account_type as enum ('ocasional', 'micro', 'empresa');

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (full_name is null or char_length(full_name) between 1 and 100),
  account_type account_type not null default 'ocasional',
  business_name text check (business_name is null or char_length(business_name) between 1 and 120),
  phone text check (phone is null or phone ~ '^\+?[0-9 ]{6,20}$'),
  terms_version text,
  terms_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on profiles
  for each row execute function set_updated_at();

alter table profiles enable row level security;
create policy "perfil: ver o meu" on profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "perfil: mudar o meu" on profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "perfil: criar o meu" on profiles for insert to authenticated
  with check (id = (select auth.uid()));
grant select, insert, update on profiles to authenticated;

-- Cria o perfil automaticamente quando alguém cria conta,
-- com o nome, tipo de conta e aceitação dos termos enviados no registo.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  t text := meta ->> 'account_type';
begin
  insert into public.profiles (id, full_name, account_type, terms_version, terms_accepted_at)
  values (
    new.id,
    nullif(left(trim(meta ->> 'full_name'), 100), ''),
    case when t in ('ocasional', 'micro', 'empresa') then t::public.account_type else 'ocasional' end,
    meta ->> 'terms_version',
    case when meta ? 'terms_version' then now() end
  )
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Contas que já existiam ficam com um perfil vazio (tipo "ocasional").
insert into profiles (id) select id from auth.users on conflict (id) do nothing;

-- Apagar a própria conta: remove o utilizador e, em cascata, todos os seus dados.
-- (As fotos são apagadas pela app antes de chamar esta função.)
create function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

commit;
