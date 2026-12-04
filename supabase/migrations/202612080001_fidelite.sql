-- Fidélité et relances : carte de fidélité (ex. 10e visite offerte) et relance des clients inactifs.
-- Migration idempotente. À exécuter dans Supabase > SQL Editor AVANT de déployer.

-- Réglages du commerce.
alter table public.businesses
  add column if not exists fidelite_active boolean not null default false,
  add column if not exists fidelite_seuil integer not null default 10,
  add column if not exists fidelite_recompense text,
  add column if not exists relance_jours integer not null default 60;

alter table public.businesses drop constraint if exists businesses_fidelite_seuil_check;
alter table public.businesses add constraint businesses_fidelite_seuil_check check (fidelite_seuil between 3 and 50);
alter table public.businesses drop constraint if exists businesses_fidelite_recompense_check;
alter table public.businesses add constraint businesses_fidelite_recompense_check
  check (fidelite_recompense is null or char_length(fidelite_recompense) <= 120);
alter table public.businesses drop constraint if exists businesses_relance_jours_check;
alter table public.businesses add constraint businesses_relance_jours_check check (relance_jours between 14 and 365);

-- Suivi par client : récompenses déjà offertes et date de la dernière relance.
alter table public.clients
  add column if not exists recompenses_utilisees integer not null default 0,
  add column if not exists relance_le timestamptz;

alter table public.clients drop constraint if exists clients_recompenses_utilisees_check;
alter table public.clients add constraint clients_recompenses_utilisees_check check (recompenses_utilisees >= 0);

-- Les règles d'accès existantes (le propriétaire gère son commerce et ses clients) couvrent ces colonnes.
