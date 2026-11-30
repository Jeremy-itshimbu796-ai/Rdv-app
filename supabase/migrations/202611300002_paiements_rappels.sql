-- Lot 3 : paiements Chariow (2 formules, anti-rejeu) et rappels WhatsApp.
-- Migration idempotente. À exécuter dans Supabase > SQL Editor APRÈS celle du lot 1
-- et AVANT de déployer le code du lot 3.

-- ---------------------------------------------------------------------------
-- 1. Anti-rejeu du webhook : chaque livraison Chariow n'est traitée qu'une fois.
--    RLS activée sans policy : seul service_role (le serveur) y accède.
-- ---------------------------------------------------------------------------
create table if not exists public.webhook_deliveries (
  delivery_id text primary key,
  fournisseur text not null default 'chariow',
  evenement text not null,
  recu_le timestamptz not null default now()
);
alter table public.webhook_deliveries enable row level security;
revoke all on table public.webhook_deliveries from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Formule active d'un commerce : 'trial', 'basique', 'pro' ou null (inaccessible).
-- ---------------------------------------------------------------------------
create or replace function public.formule_active(p_business_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when not public.business_est_accessible(b.id) then null
    when b.plan = 'trial' then 'trial'
    else coalesce((
      select sp.plan_id
      from public.subscription_payments sp
      where sp.business_id = b.id
        and sp.statut = 'successful'
        and sp.periode_fin > now()
      order by sp.periode_fin desc
      limit 1
    ), 'pro') -- paiements antérieurs à plan_id : formule unique à 20 $ = Pro
  end
  from public.businesses b
  where b.id = p_business_id;
$$;

-- ---------------------------------------------------------------------------
-- 3. activer_abonnement : idempotent, vérifie la cohérence de la vente,
--    ne réactive pas un commerce suspendu par l'admin.
-- ---------------------------------------------------------------------------
create or replace function public.activer_abonnement(
  p_reference_interne text,
  p_fournisseur_sale_id text,
  p_fournisseur_payment_id text,
  p_methode_paiement text,
  p_fournisseur_gateway text,
  p_montant_paye numeric,
  p_devise_payee text,
  p_webhook_delivery_id text,
  p_payload_fournisseur jsonb
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  paiement public.subscription_payments%rowtype;
  debut_periode timestamptz;
begin
  select * into paiement
  from public.subscription_payments
  where reference_interne = p_reference_interne
  for update;

  if not found then
    return false;
  end if;

  -- Rejeu d'une vente déjà activée : succès sans rien modifier.
  if paiement.statut = 'successful' then
    return paiement.fournisseur_sale_id = p_fournisseur_sale_id;
  end if;

  if paiement.statut not in ('pending', 'failed') then
    return false;
  end if;

  if paiement.fournisseur_sale_id is not null and paiement.fournisseur_sale_id <> p_fournisseur_sale_id then
    raise exception 'SALE_MISMATCH';
  end if;

  debut_periode := greatest(now(), coalesce((
    select max(periode_fin) from public.subscription_payments
    where business_id = paiement.business_id and statut = 'successful'
  ), now()));

  update public.subscription_payments
  set statut = 'successful',
      fournisseur = 'chariow',
      fournisseur_sale_id = p_fournisseur_sale_id,
      fournisseur_payment_id = p_fournisseur_payment_id,
      fournisseur_transaction_id = p_fournisseur_payment_id,
      methode_paiement = p_methode_paiement,
      fournisseur_gateway = p_fournisseur_gateway,
      montant_paye = p_montant_paye,
      devise_payee = p_devise_payee,
      webhook_delivery_id = p_webhook_delivery_id,
      payload_fournisseur = p_payload_fournisseur,
      periode_debut = debut_periode,
      periode_fin = debut_periode + interval '1 month',
      updated_at = now()
  where id = paiement.id;

  update public.businesses
  set plan = 'active'
  where id = paiement.business_id
    and plan <> 'suspended';

  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. reminder_logs : statuts 'processing' (verrou d'envoi) et 'skipped'
--    (rendez-vous annulé, commerce inaccessible ou formule sans rappel).
-- ---------------------------------------------------------------------------
do $$
declare
  contrainte record;
begin
  for contrainte in
    select conname
    from pg_constraint
    where conrelid = 'public.reminder_logs'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ~ '\mstatut\M'
  loop
    execute format('alter table public.reminder_logs drop constraint %I', contrainte.conname);
  end loop;
end $$;

-- La base de production contient d'anciens statuts (antérieurs aux migrations du dépôt).
-- On convertit les variantes connues vers les statuts officiels ; les autres valeurs
-- éventuelles sont conservées telles quelles et listées dans un NOTICE.
update public.reminder_logs
set statut = case lower(trim(statut))
  when 'envoye' then 'sent'
  when 'envoyé' then 'sent'
  when 'delivered' then 'sent'
  when 'success' then 'sent'
  when 'successful' then 'sent'
  when 'echec' then 'failed'
  when 'échec' then 'failed'
  when 'error' then 'failed'
  when 'erreur' then 'failed'
  when 'en_attente' then 'pending'
  when 'attente' then 'pending'
  when 'queued' then 'pending'
  when 'annule' then 'skipped'
  when 'annulé' then 'skipped'
  when 'cancelled' then 'skipped'
  when 'ignore' then 'skipped'
  else lower(trim(statut))
end
where statut is not null
  and statut not in ('pending', 'processing', 'sent', 'failed', 'skipped');

do $$
declare
  valeurs text;
begin
  select string_agg(distinct coalesce(statut, 'NULL'), ', ') into valeurs
  from public.reminder_logs
  where statut is not null
    and statut not in ('pending', 'processing', 'sent', 'failed', 'skipped');

  if not exists (
    select 1 from pg_constraint
    where conname = 'reminder_logs_statut_check'
      and conrelid = 'public.reminder_logs'::regclass
  ) then
    -- NOT VALID : la contrainte s'applique à toutes les nouvelles lignes,
    -- sans faire échouer la migration à cause d'anciennes lignes.
    alter table public.reminder_logs
      add constraint reminder_logs_statut_check
      check (statut in ('pending', 'processing', 'sent', 'failed', 'skipped')) not valid;
  end if;

  if valeurs is null then
    alter table public.reminder_logs validate constraint reminder_logs_statut_check;
  else
    raise notice 'reminder_logs : statuts non reconnus conservés (%). Contrainte laissée NOT VALID.', valeurs;
  end if;
end $$;

create index if not exists reminder_logs_a_traiter_idx
  on public.reminder_logs (next_attempt_at)
  where statut in ('pending', 'failed', 'processing');
create index if not exists reminder_logs_echecs_idx
  on public.reminder_logs (created_at desc)
  where statut = 'failed';

-- ---------------------------------------------------------------------------
-- 5. Planification des rappels 24 h et 1 h : uniquement pour les commerces
--    en essai ou en formule Pro (Essentiel = rappels manuels).
-- ---------------------------------------------------------------------------
create or replace function public.planifier_rappels()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  nb integer;
begin
  insert into public.reminder_logs (appointment_id, type_rappel, statut, next_attempt_at)
  select a.id, f.type_rappel, 'pending', now()
  from public.appointments a
  join (values
    ('24h', interval '23 hours 45 minutes', interval '24 hours 15 minutes'),
    ('1h', interval '45 minutes', interval '75 minutes')
  ) as f(type_rappel, debut, fin)
    on a.date_heure >= now() + f.debut and a.date_heure < now() + f.fin
  where a.statut = 'confirme'
    and public.formule_active(a.business_id) in ('trial', 'pro')
  on conflict (appointment_id, type_rappel) do nothing;

  get diagnostics nb = row_count;
  return nb;
end;
$$;

-- ---------------------------------------------------------------------------
-- 6. Réservation atomique d'un lot de rappels à envoyer (évite les doubles
--    envois si deux exécutions du cron se chevauchent). Un rappel bloqué en
--    'processing' plus de 10 minutes est repris automatiquement.
-- ---------------------------------------------------------------------------
create or replace function public.reserver_rappels(p_limite integer default 50)
returns table (id uuid, appointment_id uuid, type_rappel text, tentatives smallint)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  return query
  update public.reminder_logs r
  set statut = 'processing',
      next_attempt_at = now() + interval '10 minutes'
  where r.id in (
    select l.id
    from public.reminder_logs l
    where l.statut in ('pending', 'failed', 'processing')
      and l.tentatives < 3
      and l.next_attempt_at <= now()
    order by l.created_at
    limit greatest(1, least(p_limite, 200))
    for update skip locked
  )
  returning r.id, r.appointment_id, r.type_rappel::text, r.tentatives::smallint;
end;
$$;

-- ---------------------------------------------------------------------------
-- 7. Réservation publique : on rétablit le message « créneau pris » en cas de
--    double réservation simultanée (perdu dans la migration Chariow).
-- ---------------------------------------------------------------------------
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

  insert into public.appointments (business_id, service_id, client_nom, client_telephone, date_heure, duree_minutes)
  values (business.id, service.id, trim(p_client_nom), trim(p_client_telephone), date_heure_rendez_vous, service.duree_minutes)
  returning id into nouveau_rendez_vous_id;

  insert into public.reminder_logs (appointment_id, type_rappel, statut, next_attempt_at)
  values (nouveau_rendez_vous_id, 'confirmation', 'pending', now());

  return nouveau_rendez_vous_id;
exception when exclusion_violation then
  raise exception 'SLOT_UNAVAILABLE';
end;
$$;

-- ---------------------------------------------------------------------------
-- 8. Droits : fonctions internes réservées au serveur (service_role).
-- ---------------------------------------------------------------------------
do $$
declare
  fonction regprocedure;
begin
  for fonction in
    select p.oid::regprocedure
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('activer_abonnement', 'formule_active', 'planifier_rappels', 'reserver_rappels')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', fonction);
    execute format('grant execute on function %s to service_role', fonction);
  end loop;
end $$;

revoke all on function public.creer_reservation_publique(text, uuid, date, time, text, text) from public;
grant execute on function public.creer_reservation_publique(text, uuid, date, time, text, text) to anon, authenticated;
