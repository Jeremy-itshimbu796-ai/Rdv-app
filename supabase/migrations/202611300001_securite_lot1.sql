-- Lot 1 : sécurité critique.
-- Migration idempotente : elle peut être relancée sans effet de bord.
-- À exécuter dans Supabase > SQL Editor AVANT de déployer le code du lot 1.

-- ---------------------------------------------------------------------------
-- 1. Un commerçant ne peut plus modifier lui-même son plan ni sa fin d'essai.
--    Les rôles "authenticated" et "anon" (requêtes PostgREST du navigateur)
--    sont neutralisés ; service_role et les fonctions SECURITY DEFINER
--    (activer_abonnement, admin) gardent la main.
-- ---------------------------------------------------------------------------
create or replace function public.proteger_champs_facturation()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.plan := 'trial';
      new.trial_ends_at := now() + interval '14 days';
    else
      new.plan := old.plan;
      new.trial_ends_at := old.trial_ends_at;
      new.owner_id := old.owner_id;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists businesses_proteger_facturation on public.businesses;
create trigger businesses_proteger_facturation
  before insert or update on public.businesses
  for each row execute function public.proteger_champs_facturation();

-- ---------------------------------------------------------------------------
-- 2. Les paiements ne sont plus créés depuis le navigateur : seul le serveur
--    (service_role) écrit dans subscription_payments. Le propriétaire garde
--    la lecture de ses propres paiements.
-- ---------------------------------------------------------------------------
drop policy if exists subscription_payments_owner_insert on public.subscription_payments;

alter table public.subscription_payments
  add column if not exists plan_id text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'subscription_payments_plan_id_check'
      and conrelid = 'public.subscription_payments'::regclass
  ) then
    alter table public.subscription_payments
      add constraint subscription_payments_plan_id_check
      check (plan_id is null or plan_id in ('basique', 'pro')) not valid;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 3. activer_abonnement ne doit être appelable que par le serveur.
--    Supabase accorde par défaut EXECUTE à anon et authenticated :
--    un simple "revoke ... from public" ne suffit pas.
-- ---------------------------------------------------------------------------
do $$
declare
  fonction regprocedure;
begin
  for fonction in
    select p.oid::regprocedure
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'activer_abonnement'
  loop
    execute format('revoke all on function %s from public, anon, authenticated', fonction);
    execute format('grant execute on function %s to service_role', fonction);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 4. reminder_logs : une seule contrainte CHECK sur type_rappel.
--    L'ancienne contrainte héritée de la colonne "type" est supprimée.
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
      and pg_get_constraintdef(oid) ~ 'type_rappel'
      and conname <> 'reminder_logs_type_rappel_check'
  loop
    execute format('alter table public.reminder_logs drop constraint %I', contrainte.conname);
  end loop;

  if not exists (
    select 1 from pg_constraint
    where conname = 'reminder_logs_type_rappel_check'
      and conrelid = 'public.reminder_logs'::regclass
  ) then
    -- NOT VALID : ne bloque pas la migration si d'anciennes lignes ont un autre type.
    alter table public.reminder_logs
      add constraint reminder_logs_type_rappel_check
      check (type_rappel in ('confirmation', '24h', '1h')) not valid;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 5. Clés étrangères : on réaffirme les ON DELETE attendus.
--    Les contraintes sont créées NOT VALID puis validées ; si des lignes
--    orphelines existent, un NOTICE est affiché au lieu de faire échouer
--    la migration (aucune donnée n'est supprimée).
-- ---------------------------------------------------------------------------
do $$
declare
  spec record;
  fk record;
  nom_contrainte text;
begin
  for spec in
    select * from (values
      ('businesses', 'owner_id', 'auth', 'users', 'cascade'),
      ('services', 'business_id', 'public', 'businesses', 'cascade'),
      ('business_hours', 'business_id', 'public', 'businesses', 'cascade'),
      ('appointments', 'business_id', 'public', 'businesses', 'cascade'),
      ('appointments', 'service_id', 'public', 'services', 'set null'),
      ('reminder_logs', 'appointment_id', 'public', 'appointments', 'cascade'),
      ('subscription_payments', 'business_id', 'public', 'businesses', 'cascade')
    ) as t(tbl, col, ref_schema, ref_tbl, on_delete)
  loop
    nom_contrainte := spec.tbl || '_' || spec.col || '_fkey';

    for fk in
      select c.conname
      from pg_constraint c
      join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
      where c.contype = 'f'
        and c.conrelid = format('public.%I', spec.tbl)::regclass
        and array_length(c.conkey, 1) = 1
        and a.attname = spec.col
    loop
      execute format('alter table public.%I drop constraint %I', spec.tbl, fk.conname);
    end loop;

    execute format(
      'alter table public.%I add constraint %I foreign key (%I) references %I.%I(id) on delete %s not valid',
      spec.tbl, nom_contrainte, spec.col, spec.ref_schema, spec.ref_tbl, spec.on_delete
    );

    begin
      execute format('alter table public.%I validate constraint %I', spec.tbl, nom_contrainte);
    exception when foreign_key_violation then
      raise notice 'Lignes orphelines dans %.% : contrainte % laissée NOT VALID.', spec.tbl, spec.col, nom_contrainte;
    end;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 6. Suppression atomique d'un commerce par l'admin.
--    Une seule transaction : le commerce (et, par cascade, services, horaires,
--    rendez-vous, rappels, paiements) puis le compte de connexion.
-- ---------------------------------------------------------------------------
create or replace function public.admin_supprimer_business(p_business_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  proprietaire uuid;
begin
  select owner_id into proprietaire
  from public.businesses
  where id = p_business_id
  for update;

  if not found then
    raise exception 'BUSINESS_NOT_FOUND';
  end if;

  delete from public.businesses where id = p_business_id;
  delete from auth.users where id = proprietaire;

  return proprietaire;
end;
$$;

revoke all on function public.admin_supprimer_business(uuid) from public, anon, authenticated;
grant execute on function public.admin_supprimer_business(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- 7. Index manquants.
-- ---------------------------------------------------------------------------
create index if not exists businesses_plan_idx
  on public.businesses (plan);
create index if not exists businesses_created_at_idx
  on public.businesses (created_at desc);
create index if not exists appointments_service_idx
  on public.appointments (service_id);
create index if not exists appointments_statut_date_idx
  on public.appointments (statut, date_heure);
create index if not exists subscription_payments_actifs_idx
  on public.subscription_payments (business_id, periode_fin desc)
  where statut = 'successful';
create index if not exists subscription_payments_statut_created_idx
  on public.subscription_payments (statut, created_at desc);
