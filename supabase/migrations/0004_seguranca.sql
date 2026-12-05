-- =====================================================================
-- 0004 — Segurança: limites nos dados e nas fotos
-- Mesmo que alguém contorne a app e fale diretamente com a base de dados,
-- estas regras impedem preços absurdos, textos gigantes e ficheiros que não são fotos.
-- =====================================================================

begin;

-- ---------- Preços: entre 0 e 1 000 000 € ----------
alter table items
  add constraint items_purchase_price_max check (purchase_price <= 1000000),
  add constraint items_asking_price_max check (asking_price is null or asking_price <= 1000000),
  add constraint items_notes_len check (notes is null or char_length(notes) <= 2000),
  add constraint items_purchase_date_sane check (purchase_date >= date '2000-01-01');

alter table sales
  add constraint sales_sale_price_max check (sale_price <= 1000000),
  add constraint sales_fees_max check (fees <= 1000000),
  add constraint sales_shipping_max check (shipping_cost <= 1000000),
  add constraint sales_date_sane check (sale_date >= date '2000-01-01');

-- ---------- Nomes: no máximo 80 caracteres ----------
alter table categories add constraint categories_name_len check (char_length(name) <= 80);
alter table brands     add constraint brands_name_len     check (char_length(name) <= 80);
alter table models     add constraint models_name_len     check (char_length(name) <= 80);
alter table variants   add constraint variants_name_len   check (char_length(name) <= 80);
alter table platforms  add constraint platforms_name_len  check (char_length(name) <= 80);

-- ---------- Fotos ----------
-- A app limpa cada foto e grava-a sempre em JPG com menos de 1 MB.
-- O armazenamento passa a aceitar só JPG, até 2 MB (SVG, ZIP, PDF, programas: recusados).
update storage.buckets
   set allowed_mime_types = array['image/jpeg'],
       file_size_limit = 2097152
 where id = 'fotos';

-- O caminho de uma foto tem de estar na pasta da própria conta.
alter table brands   add constraint brands_image_path_own   check (image_path is null or image_path like user_id::text || '/%');
alter table models   add constraint models_image_path_own   check (image_path is null or image_path like user_id::text || '/%');
alter table variants add constraint variants_image_path_own check (image_path is null or image_path like user_id::text || '/%');

commit;
