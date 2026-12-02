-- Phase 3 : équipe (plusieurs employés), choix du praticien, flux iCal (Google Agenda).
-- Migration idempotente. À exécuter dans Supabase > SQL Editor AVANT de déployer la phase 3.
-- Compatibilité : un commerce SANS employé fonctionne exactement comme avant.

-- ---------------------------------------------------------------------------
-- 1. Employés, leurs prestations, leurs horaires (facultatifs)
-- ---------------------------------------------------------------------------
create table if not exists public.collaborateurs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  nom text not null check (char_length(nom) between 1 and 60),
  couleur text not null default '#4fa89b' check (couleur ~ '^#[0-9a-fA-F]{6}$'),
  actif boolean not null default true,
  ordre smallint not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists collaborateurs_business_idx on public.collaborateurs (business_id, ordre);

-- Prestations réalisées par chaque employé. Aucune ligne pour un service = tous les employés le réalisent.
create table if not exists public.service_collaborateurs (
  service_id uuid not null references public.services(id) on delete cascade,
  collaborateur_id uuid not null references public.collaborateurs(id) on delete cascade,
  primary key (service_id, collaborateur_id)
);

-- Horaires propres à un employé. Aucune ligne pour un jour = horaires du commerce.
create table if not exists public.collaborateur_horaires (
  collaborateur_id uuid not null references public.collaborateurs(id) on delete cascade,
  jour_semaine smallint not null check (jour_semaine between 0 and 6),
  ferme boolean not null default false,
  heure_ouverture time not null default '09:00',
  heure_fermeture time not null default '18:00',
  primary key (collaborateur_id, jour_semaine),
  check (ferme or heure_ouverture < heure_fermeture)
);

alter table public.collaborateurs enable row level security;
alter table public.service_collaborateurs enable row level security;
alter table public.collaborateur_horaires enable row level security;

drop policy if exists collaborateurs_owner_all on public.collaborateurs;
create policy collaborateurs_owner_all on public.collaborateurs for all to authenticated
  using (public.est_proprietaire_du_business(business_id))
  with check (public.est_proprietaire_du_business(business_id));

drop policy if exists service_collaborateurs_owner_all on public.service_collaborateurs;
create policy service_collaborateurs_owner_all on public.service_collaborateurs for all to authenticated
  using (exists (select 1 from public.collaborateurs c where c.id = collaborateur_id and public.est_proprietaire_du_business(c.business_id)))
  with check (exists (select 1 from public.collaborateurs c where c.id = collaborateur_id and public.est_proprietaire_du_business(c.business_id)));

drop policy if exists collaborateur_horaires_owner_all on public.collaborateur_horaires;
create policy collaborateur_horaires_owner_all on public.collaborateur_horaires for all to authenticated
  using (exists (select 1 from public.collaborateurs c where c.id = collaborateur_id and public.est_proprietaire_du_business(c.business_id)))
  with check (exists (select 1 from public.collaborateurs c where c.id = collaborateur_id and public.est_proprietaire_du_business(c.business_id)));

-- ---------------------------------------------------------------------------
-- 2. Rendez-vous et indisponibilités rattachés à un employé (facultatif)
-- ---------------------------------------------------------------------------
alter table public.appointments
  add column if not exists collaborateur_id uuid references public.collaborateurs(id) on delete set null;
alter table public.indisponibilites
  add column if not exists collaborateur_id uuid references public.collaborateurs(id) on delete cascade;
create index if not exists appointments_collaborateur_idx on public.appointments (collaborateur_id, date_heure);

-- Anti-chevauchement PAR EMPLOYÉ (les rendez-vous sans employé forment un seul agenda, comme avant).
alter table public.appointments drop constraint if exists appointments_no_confirmed_overlap;
alter table public.appointments add constraint appointments_no_confirmed_overlap
  exclude using gist (
    business_id with =,
    (coalesce(collaborateur_id, '00000000-0000-0000-0000-000000000000'::uuid)) with =,
    tsrange(
      date_heure at time zone 'UTC',
      (date_heure at time zone 'UTC') + duree_minutes * interval '1 minute',
      '[)'
    ) with &&
  ) where (statut = 'confirme');

-- ---------------------------------------------------------------------------
-- 3. Flux iCal (abonnement Google Agenda / Outlook / iPhone) : jeton secret
-- ---------------------------------------------------------------------------
alter table public.businesses
  add column if not exists calendrier_token uuid not null default gen_random_uuid();
create unique index if not exists businesses_calendrier_token_idx on public.businesses (calendrier_token);

-- ---------------------------------------------------------------------------
-- 4. Fonctions communes : horaires effectifs, créneau libre, employés éligibles
-- ---------------------------------------------------------------------------
create or replace function public.horaires_effectifs(p_business_id uuid, p_collaborateur_id uuid, p_jour smallint)
returns table (ferme boolean, heure_ouverture time, heure_fermeture time)
language sql
stable
security definer
set search_path = public
as $$
  select ch.ferme, ch.heure_ouverture, ch.heure_fermeture
  from public.collaborateur_horaires ch
  where p_collaborateur_id is not null and ch.collaborateur_id = p_collaborateur_id and ch.jour_semaine = p_jour
  union all
  select bh.ferme, bh.heure_ouverture, bh.heure_fermeture
  from public.business_hours bh
  where bh.business_id = p_business_id and bh.jour_semaine = p_jour
    and not exists (
      select 1 from public.collaborateur_horaires ch
      where p_collaborateur_id is not null and ch.collaborateur_id = p_collaborateur_id and ch.jour_semaine = p_jour
    )
  limit 1;
$$;

-- Vrai si l'employé (ou l'agenda unique si null) n'a ni rendez-vous ni indisponibilité sur la plage.
create or replace function public.creneau_libre(
  p_business_id uuid,
  p_collaborateur_id uuid,
  p_debut timestamptz,
  p_duree integer,
  p_exclure uuid default null
) returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (
      select 1 from public.appointments a
      where a.business_id = p_business_id and a.statut = 'confirme'
        and (p_exclure is null or a.id <> p_exclure)
        and a.collaborateur_id is not distinct from p_collaborateur_id
        and tstzrange(a.date_heure, a.date_heure + make_interval(mins => a.duree_minutes), '[)')
          && tstzrange(p_debut, p_debut + make_interval(mins => p_duree), '[)')
    )
    and not exists (
      select 1 from public.indisponibilites i
      where i.business_id = p_business_id
        and (i.collaborateur_id is null or i.collaborateur_id is not distinct from p_collaborateur_id)
        and tstzrange(i.debut, i.fin, '[)') && tstzrange(p_debut, p_debut + make_interval(mins => p_duree), '[)')
    );
$$;

-- Employés pouvant réaliser la prestation. Commerce sans employé actif : une seule ligne NULL (agenda unique).
create or replace function public.collaborateurs_eligibles(p_business_id uuid, p_service_id uuid, p_collaborateur_id uuid)
returns table (collaborateur_id uuid)
language sql
stable
security definer
set search_path = public
as $$
  select c.id
  from public.collaborateurs c
  where c.business_id = p_business_id and c.actif
    and (p_collaborateur_id is null or c.id = p_collaborateur_id)
    and (
      not exists (select 1 from public.service_collaborateurs sc where sc.service_id = p_service_id)
      or exists (select 1 from public.service_collaborateurs sc where sc.service_id = p_service_id and sc.collaborateur_id = c.id)
    )
  union all
  select null::uuid
  where not exists (select 1 from public.collaborateurs c where c.business_id = p_business_id and c.actif);
$$;

-- ---------------------------------------------------------------------------
-- 5. Réservation publique avec choix (facultatif) de l'employé
--    Les anciennes signatures sont supprimées pour éviter toute ambiguïté côté API ;
--    le nouveau paramètre a une valeur par défaut, donc les appels existants restent valides.
-- ---------------------------------------------------------------------------
drop function if exists public.lister_creneaux_publics(text, uuid, date);
create or replace function public.lister_creneaux_publics(
  p_slug text,
  p_service_id uuid,
  p_date date,
  p_collaborateur_id uuid default null
) returns table (heure text, disponible boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  business public.businesses%rowtype;
  service public.services%rowtype;
  jour smallint := extract(dow from p_date)::smallint;
  debut_min time;
  fin_max time;
  creneau time;
  debut_creneau timestamptz;
  libre boolean;
  dans_horaires boolean;
  c record;
  h record;
begin
  select * into business from public.businesses where slug = p_slug and public.business_est_accessible(id);
  if not found then return; end if;
  select * into service from public.services
  where id = p_service_id and business_id = business.id and actif and (date_fin is null or date_fin >= now());
  if not found then return; end if;

  -- Amplitude de la journée : de la première ouverture à la dernière fermeture des employés éligibles.
  select min(he.heure_ouverture), max(he.heure_fermeture) into debut_min, fin_max
  from public.collaborateurs_eligibles(business.id, service.id, p_collaborateur_id) e
  cross join lateral public.horaires_effectifs(business.id, e.collaborateur_id, jour) he
  where not he.ferme;
  if debut_min is null then return; end if;

  creneau := debut_min;
  while (creneau - time '00:00') + make_interval(mins => service.duree_minutes) <= (fin_max - time '00:00') loop
    debut_creneau := timezone(business.fuseau_horaire, p_date::timestamp + creneau);
    libre := false;
    dans_horaires := false;
    for c in select * from public.collaborateurs_eligibles(business.id, service.id, p_collaborateur_id) loop
      select * into h from public.horaires_effectifs(business.id, c.collaborateur_id, jour);
      if found and not h.ferme and creneau >= h.heure_ouverture
         and (creneau - time '00:00') + make_interval(mins => service.duree_minutes) <= (h.heure_fermeture - time '00:00') then
        dans_horaires := true;
        if debut_creneau >= now()
           and public.creneau_libre(business.id, c.collaborateur_id, debut_creneau, service.duree_minutes) then
          libre := true;
          exit;
        end if;
      end if;
    end loop;
    if dans_horaires then
      heure := to_char(creneau, 'HH24:MI');
      disponible := libre;
      return next;
    end if;
    creneau := creneau + interval '15 minutes';
    exit when creneau < debut_min; -- garde-fou (passage de minuit)
  end loop;
end;
$$;

drop function if exists public.creer_reservation_publique(text, uuid, date, time, text, text);
create or replace function public.creer_reservation_publique(
  p_slug text,
  p_service_id uuid,
  p_date date,
  p_heure time,
  p_client_nom text,
  p_client_telephone text,
  p_collaborateur_id uuid default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  business public.businesses%rowtype;
  service public.services%rowtype;
  jour smallint := extract(dow from p_date)::smallint;
  date_heure_rendez_vous timestamptz;
  choisi uuid;
  trouve boolean := false;
  nouveau_rendez_vous_id uuid;
  c record;
  h record;
begin
  select * into business from public.businesses where slug = p_slug and public.business_est_accessible(id);
  if not found then raise exception 'BUSINESS_UNAVAILABLE'; end if;
  select * into service from public.services
  where id = p_service_id and business_id = business.id and actif and (date_fin is null or date_fin >= now());
  if not found then raise exception 'SERVICE_UNAVAILABLE'; end if;

  date_heure_rendez_vous := timezone(business.fuseau_horaire, p_date::timestamp + p_heure);
  if date_heure_rendez_vous < now() then raise exception 'SLOT_UNAVAILABLE'; end if;

  -- « Peu importe » : l'employé éligible le moins occupé ce jour-là, puis par ordre d'affichage.
  for c in
    select e.collaborateur_id
    from public.collaborateurs_eligibles(business.id, service.id, p_collaborateur_id) e
    left join public.collaborateurs co on co.id = e.collaborateur_id
    order by (
      select count(*) from public.appointments a
      where a.business_id = business.id and a.statut = 'confirme'
        and a.collaborateur_id is not distinct from e.collaborateur_id
        and a.date_heure >= timezone(business.fuseau_horaire, p_date::timestamp)
        and a.date_heure < timezone(business.fuseau_horaire, p_date::timestamp + interval '1 day')
    ), co.ordre nulls first
  loop
    select * into h from public.horaires_effectifs(business.id, c.collaborateur_id, jour);
    if found and not h.ferme and p_heure >= h.heure_ouverture
       and (p_heure - time '00:00') + make_interval(mins => service.duree_minutes) <= (h.heure_fermeture - time '00:00')
       and public.creneau_libre(business.id, c.collaborateur_id, date_heure_rendez_vous, service.duree_minutes) then
      choisi := c.collaborateur_id;
      trouve := true;
      exit;
    end if;
  end loop;
  if not trouve then raise exception 'SLOT_UNAVAILABLE'; end if;

  insert into public.appointments
    (business_id, service_id, collaborateur_id, client_nom, client_telephone, date_heure, duree_minutes, source)
  values
    (business.id, service.id, choisi, trim(p_client_nom), trim(p_client_telephone), date_heure_rendez_vous, service.duree_minutes, 'en_ligne')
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

-- Employés proposés au client pour une prestation (étape « Avec qui ? »).
create or replace function public.lister_collaborateurs_publics(p_slug text, p_service_id uuid)
returns table (id uuid, nom text, couleur text)
language sql
stable
security definer
set search_path = public
as $$
  select c.id, c.nom, c.couleur
  from public.businesses b
  join public.collaborateurs c on c.business_id = b.id and c.actif
  where b.slug = p_slug and public.business_est_accessible(b.id)
    and (
      not exists (select 1 from public.service_collaborateurs sc where sc.service_id = p_service_id)
      or exists (select 1 from public.service_collaborateurs sc where sc.service_id = p_service_id and sc.collaborateur_id = c.id)
    )
  order by c.ordre, c.nom;
$$;

-- ---------------------------------------------------------------------------
-- 6. Déplacement par le client : même employé, ses horaires, son agenda
-- ---------------------------------------------------------------------------
create or replace function public.lister_creneaux_deplacement(p_token uuid, p_date date)
returns table (heure text, disponible boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  rdv public.appointments%rowtype;
  business public.businesses%rowtype;
  h record;
  creneau time;
  debut_creneau timestamptz;
begin
  select * into rdv from public.appointments where cancellation_token = p_token and statut = 'confirme';
  if not found then return; end if;
  select * into business from public.businesses where id = rdv.business_id and public.business_est_accessible(id);
  if not found then return; end if;

  select * into h from public.horaires_effectifs(business.id, rdv.collaborateur_id, extract(dow from p_date)::smallint);
  if not found or h.ferme then return; end if;

  creneau := h.heure_ouverture;
  while (creneau - time '00:00') + make_interval(mins => rdv.duree_minutes) <= (h.heure_fermeture - time '00:00') loop
    debut_creneau := timezone(business.fuseau_horaire, p_date::timestamp + creneau);
    heure := to_char(creneau, 'HH24:MI');
    disponible := debut_creneau >= now() + make_interval(hours => business.delai_modification_heures)
      and public.creneau_libre(business.id, rdv.collaborateur_id, debut_creneau, rdv.duree_minutes, rdv.id);
    return next;
    creneau := creneau + interval '15 minutes';
    exit when creneau < h.heure_ouverture;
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
  h record;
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

  nouvelle_date := timezone(business.fuseau_horaire, p_date::timestamp + p_heure);
  select * into h from public.horaires_effectifs(business.id, rdv.collaborateur_id, extract(dow from p_date)::smallint);
  if not found or h.ferme
    or p_heure < h.heure_ouverture
    or (p_heure - time '00:00') + make_interval(mins => rdv.duree_minutes) > (h.heure_fermeture - time '00:00')
    or nouvelle_date < now() + make_interval(hours => business.delai_modification_heures)
    or not public.creneau_libre(business.id, rdv.collaborateur_id, nouvelle_date, rdv.duree_minutes, rdv.id) then
    raise exception 'SLOT_UNAVAILABLE';
  end if;

  update public.appointments
  set date_heure = nouvelle_date, deplace_le = now(), nb_deplacements = nb_deplacements + 1
  where id = rdv.id;
  return true;
exception when exclusion_violation then
  raise exception 'SLOT_UNAVAILABLE';
end;
$$;

-- ---------------------------------------------------------------------------
-- 7. Droits
-- ---------------------------------------------------------------------------
revoke all on function public.lister_creneaux_publics(text, uuid, date, uuid) from public;
revoke all on function public.creer_reservation_publique(text, uuid, date, time, text, text, uuid) from public;
revoke all on function public.lister_collaborateurs_publics(text, uuid) from public;
revoke all on function public.lister_creneaux_deplacement(uuid, date) from public;
revoke all on function public.deplacer_reservation_publique(uuid, date, time) from public;
grant execute on function public.lister_creneaux_publics(text, uuid, date, uuid) to anon, authenticated;
grant execute on function public.creer_reservation_publique(text, uuid, date, time, text, text, uuid) to anon, authenticated;
grant execute on function public.lister_collaborateurs_publics(text, uuid) to anon, authenticated;
grant execute on function public.lister_creneaux_deplacement(uuid, date) to anon, authenticated;
grant execute on function public.deplacer_reservation_publique(uuid, date, time) to anon, authenticated;

-- Fonctions internes : appelées par les fonctions ci-dessus (SECURITY DEFINER), jamais directement.
revoke all on function public.horaires_effectifs(uuid, uuid, smallint) from public, anon, authenticated;
revoke all on function public.creneau_libre(uuid, uuid, timestamptz, integer, uuid) from public, anon, authenticated;
revoke all on function public.collaborateurs_eligibles(uuid, uuid, uuid) from public, anon, authenticated;
