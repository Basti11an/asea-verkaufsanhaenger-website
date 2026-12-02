create table if not exists public.model_overrides (
  model_id integer primary key check (model_id > 0),
  name text not null default '',
  description text not null default '',
  image_url text not null default '',
  active boolean not null default true,
  short_description text,
  images text[],
  features text[],
  specs jsonb,
  price text,
  base_equipment text[],
  construction text[],
  updated_at timestamptz not null default now(),
  constraint model_overrides_specs_array check (specs is null or jsonb_typeof(specs) = 'array'),
  constraint model_overrides_images_limit check (images is null or cardinality(images) <= 20),
  constraint model_overrides_features_limit check (features is null or cardinality(features) <= 50)
);

alter table public.model_overrides enable row level security;

drop policy if exists "model overrides public read" on public.model_overrides;
create policy "model overrides public read"
on public.model_overrides
for select
to anon, authenticated
using (true);

drop policy if exists "model overrides admin insert" on public.model_overrides;
create policy "model overrides admin insert"
on public.model_overrides
for insert
to authenticated
with check ((select public.is_admin()));

drop policy if exists "model overrides admin update" on public.model_overrides;
create policy "model overrides admin update"
on public.model_overrides
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "model overrides admin delete" on public.model_overrides;
create policy "model overrides admin delete"
on public.model_overrides
for delete
to authenticated
using ((select public.is_admin()));

revoke all on table public.model_overrides from public;
grant select on table public.model_overrides to anon, authenticated;
grant insert, update, delete on table public.model_overrides to authenticated;
