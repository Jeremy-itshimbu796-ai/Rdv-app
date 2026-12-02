-- Localisation du commerce : position GPS, repères, ville/commune, photo de la devanture.
-- Migration idempotente. À exécuter dans Supabase > SQL Editor AVANT de déployer.

alter table public.businesses
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists indications text,
  add column if not exists commune text,
  add column if not exists ville text,
  add column if not exists photo_devanture_url text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'businesses_position_check') then
    alter table public.businesses add constraint businesses_position_check check (
      (latitude is null and longitude is null)
      or (latitude between -90 and 90 and longitude between -180 and 180)
    ) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'businesses_localisation_textes_check') then
    alter table public.businesses add constraint businesses_localisation_textes_check check (
      (indications is null or char_length(indications) <= 300)
      and (commune is null or char_length(commune) <= 80)
      and (ville is null or char_length(ville) <= 80)
    ) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'businesses_fuseau_rdc_check') then
    -- Les deux fuseaux de la RDC (Kinshasa UTC+1, Lubumbashi UTC+2) ; d'autres restent possibles plus tard.
    alter table public.businesses add constraint businesses_fuseau_rdc_check
      check (fuseau_horaire ~ '^[A-Za-z]+/[A-Za-z_]+$') not valid;
  end if;
end $$;

-- Page publique : la signature de retour change, la fonction est recréée.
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
  photo_devanture_url text
)
language sql
stable
security definer
set search_path = public
as $$
  select b.id, b.nom, b.slug, b.description, b.logo_url, b.adresse, b.banniere_url, b.telephone,
         b.latitude, b.longitude, b.indications, b.commune, b.ville, b.photo_devanture_url
  from public.businesses b
  where b.slug = p_slug and public.business_est_accessible(b.id);
$$;

revoke all on function public.obtenir_business_public(text) from public;
grant execute on function public.obtenir_business_public(text) to anon, authenticated;

-- Page « Mon rendez-vous » : ajout de l'itinéraire.
drop function if exists public.obtenir_gestion_rdv(uuid);
create function public.obtenir_gestion_rdv(p_token uuid)
returns table (
  business_nom text,
  slug text,
  fuseau_horaire text,
  service_nom text,
  date_heure timestamptz,
  duree_minutes integer,
  statut text,
  delai_heures smallint,
  modifiable boolean,
  avis_possible boolean,
  avis_note smallint,
  telephone text,
  adresse text,
  latitude double precision,
  longitude double precision,
  indications text,
  commune text,
  ville text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    b.nom,
    b.slug,
    b.fuseau_horaire,
    s.nom,
    a.date_heure,
    a.duree_minutes,
    a.statut,
    b.delai_modification_heures,
    a.statut = 'confirme'
      and a.date_heure - make_interval(hours => b.delai_modification_heures) > now()
      and a.nb_deplacements < 3
      and public.business_est_accessible(b.id),
    b.avis_actifs
      and (a.statut = 'termine' or (a.statut = 'confirme' and a.date_heure < now()))
      and a.date_heure > now() - interval '60 days',
    av.note,
    b.telephone,
    b.adresse,
    b.latitude,
    b.longitude,
    b.indications,
    b.commune,
    b.ville
  from public.appointments a
  join public.businesses b on b.id = a.business_id
  left join public.services s on s.id = a.service_id
  left join public.avis av on av.appointment_id = a.id
  where a.cancellation_token = p_token;
$$;

revoke all on function public.obtenir_gestion_rdv(uuid) from public;
grant execute on function public.obtenir_gestion_rdv(uuid) to anon, authenticated;
