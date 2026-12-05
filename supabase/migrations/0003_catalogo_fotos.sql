-- =====================================================================
-- 0003 — Catálogo: fotos por marca/modelo/variante e juntar duplicados
-- =====================================================================

begin;

-- ---------- Fotos ----------
alter table brands add column image_path text;
alter table models add column image_path text;
alter table variants add column image_path text;

-- Armazenamento privado: cada conta só lê e escreve na sua pasta (<user_id>/...).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "fotos: ler as minhas" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos: enviar para a minha pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos: substituir as minhas" on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos: apagar as minhas" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- Juntar duplicados ----------
-- Correm com as permissões de quem chama (security invoker), por isso as regras de RLS
-- continuam a aplicar-se; as verificações extra dão mensagens claras.

create function merge_variants(src uuid, dst uuid) returns void
language plpgsql security invoker set search_path = public as $$
declare s variants; d variants;
begin
  select * into s from variants where id = src;
  select * into d from variants where id = dst;
  if s.id is null or d.id is null then raise exception 'Variante não encontrada'; end if;
  if s.id = d.id then return; end if;
  if s.model_id <> d.model_id then raise exception 'Só podes juntar variantes do mesmo modelo'; end if;
  update items set variant_id = dst where variant_id = src;
  if d.image_path is null and s.image_path is not null then
    update variants set image_path = s.image_path where id = dst;
  end if;
  delete from variants where id = src;
end $$;

create function merge_models(src uuid, dst uuid) returns void
language plpgsql security invoker set search_path = public as $$
declare s models; d models; v variants; twin uuid;
begin
  select * into s from models where id = src;
  select * into d from models where id = dst;
  if s.id is null or d.id is null then raise exception 'Modelo não encontrado'; end if;
  if s.id = d.id then return; end if;
  for v in select * from variants where model_id = src loop
    select id into twin from variants where model_id = dst and lower(trim(name)) = lower(trim(v.name));
    if twin is null then
      update variants set model_id = dst where id = v.id;
    else
      perform merge_variants_any(v.id, twin);
    end if;
  end loop;
  update items set model_id = dst where model_id = src;
  update models set
    category_id = coalesce(d.category_id, s.category_id),
    image_path = coalesce(d.image_path, s.image_path)
  where id = dst;
  delete from models where id = src;
end $$;

-- Igual a merge_variants mas sem exigir o mesmo modelo (usado ao juntar modelos).
create function merge_variants_any(src uuid, dst uuid) returns void
language plpgsql security invoker set search_path = public as $$
begin
  update items set variant_id = dst where variant_id = src;
  update variants set image_path = coalesce(image_path, (select image_path from variants where id = src)) where id = dst;
  delete from variants where id = src;
end $$;

create function merge_brands(src uuid, dst uuid) returns void
language plpgsql security invoker set search_path = public as $$
declare s brands; d brands; m models; twin uuid;
begin
  select * into s from brands where id = src;
  select * into d from brands where id = dst;
  if s.id is null or d.id is null then raise exception 'Marca não encontrada'; end if;
  if s.id = d.id then return; end if;
  for m in select * from models where brand_id = src loop
    select id into twin from models where brand_id = dst and lower(trim(name)) = lower(trim(m.name));
    if twin is null then
      update models set brand_id = dst where id = m.id;
    else
      perform merge_models(m.id, twin);
    end if;
  end loop;
  update brands set image_path = coalesce(d.image_path, s.image_path) where id = dst;
  delete from brands where id = src;
end $$;

revoke execute on function merge_variants(uuid, uuid), merge_models(uuid, uuid),
  merge_variants_any(uuid, uuid), merge_brands(uuid, uuid) from public, anon;
grant execute on function merge_variants(uuid, uuid), merge_models(uuid, uuid),
  merge_variants_any(uuid, uuid), merge_brands(uuid, uuid) to authenticated;

commit;
