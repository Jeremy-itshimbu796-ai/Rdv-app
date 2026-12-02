-- Phase 1 : agenda, fiches clients, indisponibilités, alertes au professionnel.
-- Migration idempotente. À exécuter dans Supabase > SQL Editor AVANT de déployer la phase 1.

-- ---------------------------------------------------------------------------
-- 1. Fiches clients : une par numéro WhatsApp et par commerce.
-- ---------------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  nom text not null check (char_length(nom) between 1 and 120),
  telephone text not null,
  notes text check (notes is null or char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, telephone)
);

create index if not exists clients_business_nom_idx on public.clients (business_id, nom);

alter table public.clients enable row level security;
drop policy if exists clients_owner_all on public.clients;
create policy clients_owner_all on public.clients for all to authenticated
  using (public.est_proprietaire_du_business(business_id))
  with check (public.est_proprietaire_du_business(business_id));

-- ---------------------------------------------------------------------------
-- 2. Rendez-vous : lien vers la fiche client, origine, suivi des annulations.
-- ---------------------------------------------------------------------------
alter table public.appointments
  add column if not exists client_id uuid references public.clients(id) on delete set null,
  add column if not exists source text not null default 'en_ligne',
  add column if not exists annule_le timestamptz,
  add column if not exists annule_par text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'appointments_source_check') then
    alter table public.appointments
      add constraint appointments_source_check check (source in ('en_ligne', 'manuel')) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'appointments_annule_par_check') then
    alter table public.appointments
      add constraint appointments_annule_par_check check (annule_par is null or annule_par in ('client', 'pro')) not valid;
  end if;
end $$;

create index if not exists appointments_client_idx on public.appointments (client_id);
create index if not exists appointments_business_created_idx on public.appointments (business_id, created_at desc);

-- Chaque rendez-vous (en ligne ou manuel) est rattaché automatiquement à une fiche client.
create or replace function public.lier_client_rendez_vous()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.client_id is null
     or (tg_op = 'UPDATE' and new.client_telephone is distinct from old.client_telephone) then
    insert into public.clients (business_id, nom, telephone)
    values (new.business_id, trim(new.client_nom), trim(new.client_telephone))
    on conflict (business_id, telephone) do update set updated_at = now()
    returning id into new.client_id;
  end if;
  return new;
end;
$$;

drop trigger if exists appointments_lier_client on public.appointments;
create trigger appointments_lier_client
  before insert or update of client_telephone, client_id on public.appointments
  for each row execute function public.lier_client_rendez_vous();

-- Un rendez-vous déplacé doit recevoir de nouveaux rappels 24 h / 1 h.
create or replace function public.reinitialiser_rappels_si_deplace()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.date_heure is distinct from old.date_heure then
    delete from public.reminder_logs
    where appointment_id = new.id and type_rappel in ('24h', '1h');
  end if;
  return new;
end;
$$;

drop trigger if exists appointments_reinitialiser_rappels on public.appointments;
create trigger appointments_reinitialiser_rappels
  after update of date_heure on public.appointments
  for each row execute function public.reinitialiser_rappels_si_deplace();

-- Reprise de l'existant : une fiche par client déjà venu.
insert into public.clients (business_id, nom, telephone, created_at)
select distinct on (a.business_id, trim(a.client_telephone))
  a.business_id, trim(a.client_nom), trim(a.client_telephone), a.created_at
from public.appointments a
order by a.business_id, trim(a.client_telephone), a.created_at desc
on conflict (business_id, telephone) do nothing;

update public.appointments a
set client_id = c.id
from public.clients c
where a.client_id is null
  and c.business_id = a.business_id
  and c.telephone = trim(a.client_telephone);

-- ---------------------------------------------------------------------------
-- 3. Indisponibilités : congés, pauses, fermetures exceptionnelles.
-- ---------------------------------------------------------------------------
create table if not exists public.indisponibilites (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  debut timestamptz not null,
  fin timestamptz not null,
  motif text check (motif is null or char_length(motif) <= 120),
  created_at timestamptz not null default now(),
  check (fin > debut)
);

create index if not exists indisponibilites_business_debut_idx on public.indisponibilites (business_id, debut);

alter table public.indisponibilites enable row level security;
drop policy if exists indisponibilites_owner_all on public.indisponibilites;
create policy indisponibilites_owner_all on public.indisponibilites for all to authenticated
  using (public.est_proprietaire_du_business(business_id))
  with check (public.est_proprietaire_du_business(business_id));

-- ---------------------------------------------------------------------------
-- 4. Réglages du commerce : alertes WhatsApp, notifications, démarrage guidé.
-- ---------------------------------------------------------------------------
alter table public.businesses
  add column if not exists alertes_whatsapp boolean not null default true,
  add column if not exists notifications_vues_le timestamptz,
  add column if not exists demarrage_masque boolean not null default false;

-- ---------------------------------------------------------------------------
-- 5. Nouveau type de message : alerte au professionnel (nouvelle réservation).
-- ---------------------------------------------------------------------------
do $$
declare
  contrainte record;
begin
  for contrainte in
    select conname from pg_constraint
    where conrelid = 'public.reminder_logs'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ~ 'type_rappel'
  loop
    execute format('alter table public.reminder_logs drop constraint %I', contrainte.conname);
  end loop;

  alter table public.reminder_logs
    add constraint reminder_logs_type_rappel_check
    check (type_rappel in ('confirmation', '24h', '1h', 'alerte_pro')) not valid;
end $$;

-- ---------------------------------------------------------------------------
-- 6. Réservation publique : respect des indisponibilités + alerte au pro.
-- ---------------------------------------------------------------------------
create or replace function public.lister_creneaux_publics(
  p_slug text,
  p_service_id uuid,
  p_date date
) returns table (heure text, disponible boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  business public.businesses%rowtype;
  service public.services%rowtype;
  horaire public.business_hours%rowtype;
  debut_journee timestamptz;
  fin_journee timestamptz;
  debut_creneau timestamptz;
begin
  select * into business from public.businesses
  where slug = p_slug and public.business_est_accessible(id);
  if not found then return; end if;

  select * into service from public.services
  where id = p_service_id and business_id = business.id and actif
    and (date_fin is null or date_fin >= now());
  if not found then return; end if;

  select * into horaire from public.business_hours
  where business_id = business.id and jour_semaine = extract(dow from p_date)::smallint;
  if not found or horaire.ferme then return; end if;

  debut_journee := timezone(business.fuseau_horaire, p_date::timestamp + horaire.heure_ouverture);
  fin_journee := timezone(business.fuseau_horaire, p_date::timestamp + horaire.heure_fermeture);

  for debut_creneau in
    select generate_series(debut_journee, fin_journee - make_interval(mins => service.duree_minutes), interval '15 minutes')
  loop
    heure := to_char(debut_creneau at time zone business.fuseau_horaire, 'HH24:MI');
    disponible := debut_creneau >= now()
      and not exists (
        select 1 from public.appointments a
        where a.business_id = business.id and a.statut = 'confirme'
          and tstzrange(a.date_heure, a.date_heure + make_interval(mins => a.duree_minutes), '[)')
            && tstzrange(debut_creneau, debut_creneau + make_interval(mins => service.duree_minutes), '[)')
      )
      and not exists (
        select 1 from public.indisponibilites i
        where i.business_id = business.id
          and tstzrange(i.debut, i.fin, '[)')
            && tstzrange(debut_creneau, debut_creneau + make_interval(mins => service.duree_minutes), '[)')
      );
    return next;
  end loop;
end;
$$;

create or replace function public.creer_reservation_publique(
  p_slug text,
  p_service_id uuid,
  p_date date,
  p_heure time,
  p_client_nom text,
  p_client_telephone text
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  business public.businesses%rowtype;
  service public.services%rowtype;
  horaire public.business_hours%rowtype;
  date_locale timestamp;
  date_heure_rendez_vous timestamptz;
  nouveau_rendez_vous_id uuid;
begin
  select * into business from public.businesses
  where slug = p_slug and public.business_est_accessible(id);
  if not found then raise exception 'BUSINESS_UNAVAILABLE'; end if;

  select * into service from public.services
  where id = p_service_id and business_id = business.id and actif
    and (date_fin is null or date_fin >= now());
  if not found then raise exception 'SERVICE_UNAVAILABLE'; end if;

  date_locale := p_date::timestamp + p_heure;
  date_heure_rendez_vous := timezone(business.fuseau_horaire, date_locale);
  select * into horaire from public.business_hours
  where business_id = business.id and jour_semaine = extract(dow from date_locale)::smallint;
  if not found or horaire.ferme
    or date_locale::time < horaire.heure_ouverture
    or date_locale::time + make_interval(mins => service.duree_minutes) > horaire.heure_fermeture
    or date_heure_rendez_vous < now() then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  if exists (
    select 1 from public.indisponibilites i
    where i.business_id = business.id
      and tstzrange(i.debut, i.fin, '[)')
        && tstzrange(date_heure_rendez_vous, date_heure_rendez_vous + make_interval(mins => service.duree_minutes), '[)')
  ) then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  insert into public.appointments (business_id, service_id, client_nom, client_telephone, date_heure, duree_minutes, source)
  values (business.id, service.id, trim(p_client_nom), trim(p_client_telephone), date_heure_rendez_vous, service.duree_minutes, 'en_ligne')
  returning id into nouveau_rendez_vous_id;

  insert into public.reminder_logs (appointment_id, type_rappel, statut, next_attempt_at)
  values (nouveau_rendez_vous_id, 'confirmation', 'pending', now());

  if business.alertes_whatsapp then
    insert into public.reminder_logs (appointment_id, type_rappel, statut, next_attempt_at)
    values (nouveau_rendez_vous_id, 'alerte_pro', 'pending', now());
  end if;

  return nouveau_rendez_vous_id;
exception when exclusion_violation then
  raise exception 'SLOT_UNAVAILABLE';
end;
$$;

-- Annulation par le client : on garde la date et l'auteur (notifications du pro).
create or replace function public.annuler_reservation_publique(p_token uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.appointments
  set statut = 'annule',
      annule_le = now(),
      annule_par = 'client'
  where cancellation_token = p_token
    and statut = 'confirme'
    and date_heure > now();

  return found;
end;
$$;

revoke all on function public.lister_creneaux_publics(text, uuid, date) from public;
revoke all on function public.creer_reservation_publique(text, uuid, date, time, text, text) from public;
revoke all on function public.annuler_reservation_publique(uuid) from public;
grant execute on function public.lister_creneaux_publics(text, uuid, date) to anon, authenticated;
grant execute on function public.creer_reservation_publique(text, uuid, date, time, text, text) to anon, authenticated;
grant execute on function public.annuler_reservation_publique(uuid) to anon, authenticated;

-- Fonctions internes des déclencheurs : jamais appelables directement.
revoke all on function public.lier_client_rendez_vous() from public, anon, authenticated;
revoke all on function public.reinitialiser_rappels_si_deplace() from public, anon, authenticated;
