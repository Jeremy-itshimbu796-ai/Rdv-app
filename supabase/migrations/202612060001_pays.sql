-- Ouverture à toute l'Afrique : pays du commerce, fuseaux horaires de tous les pays africains.
-- Migration idempotente. À exécuter dans Supabase > SQL Editor AVANT de déployer.

-- 1) Pays du commerce (code ISO à 2 lettres). Les commerces existants sont en RDC.
alter table public.businesses
  add column if not exists pays text not null default 'CD';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'businesses_pays_check') then
    alter table public.businesses add constraint businesses_pays_check check (pays ~ '^[A-Z]{2}$');
  end if;
end $$;

-- 2) Fuseaux : l'ancienne contrainte refusait les tirets (ex. Africa/Porto-Novo au Bénin).
--    On accepte tout fuseau connu de PostgreSQL (Africa/…, Indian/…, Atlantic/…).
alter table public.businesses drop constraint if exists businesses_fuseau_rdc_check;

create or replace function public.est_fuseau_valide(p_fuseau text)
returns boolean
language sql
stable
set search_path = public, pg_catalog
as $$
  select p_fuseau is not null and exists (select 1 from pg_catalog.pg_timezone_names where name = p_fuseau);
$$;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'businesses_fuseau_check') then
    alter table public.businesses add constraint businesses_fuseau_check
      check (public.est_fuseau_valide(fuseau_horaire)) not valid;
  end if;
end $$;

-- 3) Page publique : le pays sert à compléter le numéro du client (indicatif).
drop function if exists public.obtenir_business_public(text);
create function public.obtenir_business_public(p_slug text)
returns table (
  id uuid,
  nom text,
  slug text,
  description text,
  logo_url text,
  adresse text,
  banniere_url text,
  telephone text,
  latitude double precision,
  longitude double precision,
  indications text,
  commune text,
  ville text,
  photo_devanture_url text,
  pays text
)
language sql
stable
security definer
set search_path = public
as $$
  select b.id, b.nom, b.slug, b.description, b.logo_url, b.adresse, b.banniere_url, b.telephone,
         b.latitude, b.longitude, b.indications, b.commune, b.ville, b.photo_devanture_url, b.pays
  from public.businesses b
  where b.slug = p_slug and public.business_est_accessible(b.id);
$$;

revoke all on function public.obtenir_business_public(text) from public;
grant execute on function public.obtenir_business_public(text) to anon, authenticated;
