-- Phase 2 : déplacement du rendez-vous par le client, avis clients.
-- Migration idempotente. À exécuter dans Supabase > SQL Editor AVANT de déployer la phase 2.

-- ---------------------------------------------------------------------------
-- 1. Réglages du commerce
-- ---------------------------------------------------------------------------
alter table public.businesses
  add column if not exists lien_avis_google text,
  add column if not exists delai_modification_heures smallint not null default 2,
  add column if not exists avis_actifs boolean not null default true;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'businesses_lien_avis_google_check') then
    alter table public.businesses add constraint businesses_lien_avis_google_check
      check (lien_avis_google is null or lien_avis_google ~ '^https://[^\s]{4,300}$') not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'businesses_delai_modification_check') then
    alter table public.businesses add constraint businesses_delai_modification_check
      check (delai_modification_heures between 0 and 72) not valid;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 2. Suivi des déplacements
-- ---------------------------------------------------------------------------
alter table public.appointments
  add column if not exists deplace_le timestamptz,
  add column if not exists nb_deplacements smallint not null default 0;

-- ---------------------------------------------------------------------------
-- 3. Avis clients (un par rendez-vous terminé)
-- ---------------------------------------------------------------------------
create table if not exists public.avis (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  appointment_id uuid not null unique references public.appointments(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  prenom text not null check (char_length(prenom) between 1 and 60),
  note smallint not null check (note between 1 and 5),
  commentaire text check (commentaire is null or char_length(commentaire) <= 600),
  publie boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists avis_business_created_idx on public.avis (business_id, created_at desc);

alter table public.avis enable row level security;
-- Le commerçant lit ses avis, peut les masquer ou les supprimer ; l'écriture passe par la RPC laisser_avis.
drop policy if exists avis_owner_select on public.avis;
create policy avis_owner_select on public.avis for select to authenticated
  using (public.est_proprietaire_du_business(business_id));
drop policy if exists avis_owner_update on public.avis;
create policy avis_owner_update on public.avis for update to authenticated
  using (public.est_proprietaire_du_business(business_id))
  with check (public.est_proprietaire_du_business(business_id));
drop policy if exists avis_owner_delete on public.avis;
create policy avis_owner_delete on public.avis for delete to authenticated
  using (public.est_proprietaire_du_business(business_id));

-- ---------------------------------------------------------------------------
-- 4. Nouveau message : demande d'avis après la visite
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
    check (type_rappel in ('confirmation', '24h', '1h', 'alerte_pro', 'demande_avis')) not valid;
end $$;

-- Rendez-vous marqué « terminé » : demande d'avis programmée 1 h plus tard (si le commerce l'autorise).
create or replace function public.programmer_demande_avis()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.statut = 'termine' and old.statut is distinct from 'termine'
     and exists (select 1 from public.businesses b where b.id = new.business_id and b.avis_actifs) then
    insert into public.reminder_logs (appointment_id, type_rappel, statut, next_attempt_at)
    values (new.id, 'demande_avis', 'pending', now() + interval '1 hour')
    on conflict (appointment_id, type_rappel) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists appointments_programmer_demande_avis on public.appointments;
create trigger appointments_programmer_demande_avis
  after update of statut on public.appointments
  for each row execute function public.programmer_demande_avis();

-- ---------------------------------------------------------------------------
-- 5. Page publique de gestion du rendez-vous (lien unique envoyé au client)
-- ---------------------------------------------------------------------------
create or replace function public.obtenir_gestion_rdv(p_token uuid)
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
  avis_note smallint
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
    av.note
  from public.appointments a
  join public.businesses b on b.id = a.business_id
  left join public.services s on s.id = a.service_id
  left join public.avis av on av.appointment_id = a.id
  where a.cancellation_token = p_token;
$$;

-- Créneaux pour déplacer un rendez-vous (sans compter le rendez-vous lui-même comme occupé).
create or replace function public.lister_creneaux_deplacement(p_token uuid, p_date date)
returns table (heure text, disponible boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  rdv public.appointments%rowtype;
  business public.businesses%rowtype;
  horaire public.business_hours%rowtype;
  debut_journee timestamptz;
  fin_journee timestamptz;
  debut_creneau timestamptz;
begin
  select * into rdv from public.appointments where cancellation_token = p_token and statut = 'confirme';
  if not found then return; end if;
  select * into business from public.businesses where id = rdv.business_id and public.business_est_accessible(id);
  if not found then return; end if;

  select * into horaire from public.business_hours
  where business_id = business.id and jour_semaine = extract(dow from p_date)::smallint;
  if not found or horaire.ferme then return; end if;

  debut_journee := timezone(business.fuseau_horaire, p_date::timestamp + horaire.heure_ouverture);
  fin_journee := timezone(business.fuseau_horaire, p_date::timestamp + horaire.heure_fermeture);

  for debut_creneau in
    select generate_series(debut_journee, fin_journee - make_interval(mins => rdv.duree_minutes), interval '15 minutes')
  loop
    heure := to_char(debut_creneau at time zone business.fuseau_horaire, 'HH24:MI');
    disponible := debut_creneau >= now() + make_interval(hours => business.delai_modification_heures)
      and not exists (
        select 1 from public.appointments a
        where a.business_id = business.id and a.statut = 'confirme' and a.id <> rdv.id
          and tstzrange(a.date_heure, a.date_heure + make_interval(mins => a.duree_minutes), '[)')
            && tstzrange(debut_creneau, debut_creneau + make_interval(mins => rdv.duree_minutes), '[)')
      )
      and not exists (
        select 1 from public.indisponibilites i
        where i.business_id = business.id
          and tstzrange(i.debut, i.fin, '[)')
            && tstzrange(debut_creneau, debut_creneau + make_interval(mins => rdv.duree_minutes), '[)')
      );
    return next;
  end loop;
end;
$$;

create or replace function public.deplacer_reservation_publique(p_token uuid, p_date date, p_heure time)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  rdv public.appointments%rowtype;
  business public.businesses%rowtype;
  horaire public.business_hours%rowtype;
  date_locale timestamp;
  nouvelle_date timestamptz;
begin
  select * into rdv from public.appointments where cancellation_token = p_token for update;
  if not found or rdv.statut <> 'confirme' then raise exception 'RDV_NON_MODIFIABLE'; end if;

  select * into business from public.businesses where id = rdv.business_id;
  if not public.business_est_accessible(business.id)
     or rdv.date_heure - make_interval(hours => business.delai_modification_heures) <= now()
     or rdv.nb_deplacements >= 3 then
    raise exception 'RDV_NON_MODIFIABLE';
  end if;

  date_locale := p_date::timestamp + p_heure;
  nouvelle_date := timezone(business.fuseau_horaire, date_locale);
  select * into horaire from public.business_hours
  where business_id = business.id and jour_semaine = extract(dow from date_locale)::smallint;
  if not found or horaire.ferme
    or date_locale::time < horaire.heure_ouverture
    or date_locale::time + make_interval(mins => rdv.duree_minutes) > horaire.heure_fermeture
    or nouvelle_date < now() + make_interval(hours => business.delai_modification_heures) then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  if exists (
    select 1 from public.indisponibilites i
    where i.business_id = business.id
      and tstzrange(i.debut, i.fin, '[)')
        && tstzrange(nouvelle_date, nouvelle_date + make_interval(mins => rdv.duree_minutes), '[)')
  ) then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  update public.appointments
  set date_heure = nouvelle_date,
      deplace_le = now(),
      nb_deplacements = nb_deplacements + 1
  where id = rdv.id;

  return true;
exception when exclusion_violation then
  raise exception 'SLOT_UNAVAILABLE';
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. Avis : dépôt par le client, lecture publique
-- ---------------------------------------------------------------------------
create or replace function public.laisser_avis(p_token uuid, p_note smallint, p_commentaire text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  rdv public.appointments%rowtype;
  business public.businesses%rowtype;
  prenom_client text;
begin
  if p_note is null or p_note < 1 or p_note > 5 then raise exception 'NOTE_INVALIDE'; end if;

  select * into rdv from public.appointments where cancellation_token = p_token;
  if not found then raise exception 'AVIS_IMPOSSIBLE'; end if;
  select * into business from public.businesses where id = rdv.business_id;

  if not business.avis_actifs
     or not (rdv.statut = 'termine' or (rdv.statut = 'confirme' and rdv.date_heure < now()))
     or rdv.date_heure <= now() - interval '60 days' then
    raise exception 'AVIS_IMPOSSIBLE';
  end if;

  prenom_client := split_part(trim(rdv.client_nom), ' ', 1);

  insert into public.avis (business_id, appointment_id, client_id, prenom, note, commentaire)
  values (rdv.business_id, rdv.id, rdv.client_id, left(prenom_client, 60), p_note,
          nullif(left(trim(coalesce(p_commentaire, '')), 600), ''))
  on conflict (appointment_id) do update
    set note = excluded.note,
        commentaire = excluded.commentaire,
        updated_at = now();

  -- Lien Google renvoyé seulement pour une bonne note : le client peut aussi y laisser son avis.
  return case when p_note >= 4 then business.lien_avis_google else null end;
end;
$$;

create or replace function public.obtenir_avis_publics(p_slug text)
returns table (moyenne numeric, total bigint, derniers jsonb)
language sql
stable
security definer
set search_path = public
as $$
  with b as (
    select id from public.businesses
    where slug = p_slug and avis_actifs and public.business_est_accessible(id)
  ),
  publies as (
    select a.* from public.avis a join b on b.id = a.business_id where a.publie
  )
  select
    round(avg(note)::numeric, 1),
    count(*),
    coalesce((
      select jsonb_agg(jsonb_build_object('prenom', d.prenom, 'note', d.note, 'commentaire', d.commentaire, 'date', d.created_at)
                       order by d.created_at desc)
      from (select * from publies where commentaire is not null order by created_at desc limit 6) d
    ), '[]'::jsonb)
  from publies;
$$;

-- ---------------------------------------------------------------------------
-- 7. Droits
-- ---------------------------------------------------------------------------
revoke all on function public.obtenir_gestion_rdv(uuid) from public;
revoke all on function public.lister_creneaux_deplacement(uuid, date) from public;
revoke all on function public.deplacer_reservation_publique(uuid, date, time) from public;
revoke all on function public.laisser_avis(uuid, smallint, text) from public;
revoke all on function public.obtenir_avis_publics(text) from public;
grant execute on function public.obtenir_gestion_rdv(uuid) to anon, authenticated;
grant execute on function public.lister_creneaux_deplacement(uuid, date) to anon, authenticated;
grant execute on function public.deplacer_reservation_publique(uuid, date, time) to anon, authenticated;
grant execute on function public.laisser_avis(uuid, smallint, text) to anon, authenticated;
grant execute on function public.obtenir_avis_publics(text) to anon, authenticated;

revoke all on function public.programmer_demande_avis() from public, anon, authenticated;
