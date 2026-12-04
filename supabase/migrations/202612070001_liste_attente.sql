-- Liste d'attente : quand une journée est complète, le client laisse son nom et son numéro ;
-- le commerçant le prévient (WhatsApp) dès qu'une place se libère.
-- Migration idempotente. À exécuter dans Supabase > SQL Editor AVANT de déployer.

create table if not exists public.liste_attente (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  collaborateur_id uuid references public.collaborateurs(id) on delete set null,
  jour date not null,
  client_nom text not null check (char_length(client_nom) between 2 and 120),
  client_telephone text not null check (client_telephone ~ '^\+[1-9][0-9]{6,14}$'),
  statut text not null default 'en_attente' check (statut in ('en_attente', 'prevenu', 'reserve', 'retire')),
  prevenu_le timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists liste_attente_business_jour_idx on public.liste_attente (business_id, jour);

-- Une seule inscription active par numéro et par jour chez un même commerce.
create unique index if not exists liste_attente_unique_actif
  on public.liste_attente (business_id, jour, client_telephone)
  where statut = 'en_attente';

alter table public.liste_attente enable row level security;

drop policy if exists liste_attente_owner_select on public.liste_attente;
create policy liste_attente_owner_select on public.liste_attente for select to authenticated
  using (public.est_proprietaire_du_business(business_id));

drop policy if exists liste_attente_owner_update on public.liste_attente;
create policy liste_attente_owner_update on public.liste_attente for update to authenticated
  using (public.est_proprietaire_du_business(business_id))
  with check (public.est_proprietaire_du_business(business_id));

drop policy if exists liste_attente_owner_delete on public.liste_attente;
create policy liste_attente_owner_delete on public.liste_attente for delete to authenticated
  using (public.est_proprietaire_du_business(business_id));

-- Inscription publique (page de réservation, sans compte). Aucune insertion directe : tout passe par ici.
create or replace function public.rejoindre_liste_attente(
  p_slug text,
  p_service_id uuid,
  p_date date,
  p_client_nom text,
  p_client_telephone text,
  p_collaborateur_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_business public.businesses%rowtype;
  v_id uuid;
begin
  select * into v_business from public.businesses where slug = p_slug;
  if not found or not public.business_est_accessible(v_business.id) then
    raise exception 'BUSINESS_INDISPONIBLE';
  end if;

  if p_date < (now() at time zone coalesce(v_business.fuseau_horaire, 'Africa/Kinshasa'))::date
     or p_date > (now() at time zone coalesce(v_business.fuseau_horaire, 'Africa/Kinshasa'))::date + 180 then
    raise exception 'DATE_INVALIDE';
  end if;

  if p_service_id is not null and not exists (
    select 1 from public.services where id = p_service_id and business_id = v_business.id and actif
  ) then
    raise exception 'SERVICE_INVALIDE';
  end if;

  if p_collaborateur_id is not null and not exists (
    select 1 from public.collaborateurs where id = p_collaborateur_id and business_id = v_business.id and actif
  ) then
    raise exception 'COLLABORATEUR_INVALIDE';
  end if;

  -- Déjà inscrit ce jour-là : on renvoie l'inscription existante (pas de doublon, pas d'erreur).
  select id into v_id from public.liste_attente
  where business_id = v_business.id and jour = p_date
    and client_telephone = p_client_telephone and statut = 'en_attente';
  if v_id is not null then
    return v_id;
  end if;

  -- Garde-fou contre le remplissage abusif : 30 inscriptions actives maximum par jour et par commerce.
  if (select count(*) from public.liste_attente
      where business_id = v_business.id and jour = p_date and statut = 'en_attente') >= 30 then
    raise exception 'LISTE_PLEINE';
  end if;

  insert into public.liste_attente (business_id, service_id, collaborateur_id, jour, client_nom, client_telephone)
  values (v_business.id, p_service_id, p_collaborateur_id, p_date, trim(p_client_nom), p_client_telephone)
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.rejoindre_liste_attente(text, uuid, date, text, text, uuid) from public;
grant execute on function public.rejoindre_liste_attente(text, uuid, date, text, text, uuid) to anon, authenticated;
