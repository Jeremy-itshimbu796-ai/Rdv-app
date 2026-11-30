-- Lot 4 : limitation de débit partagée entre toutes les instances Vercel.
-- Migration idempotente. À exécuter dans Supabase > SQL Editor avant de déployer le lot 4.
-- (Sans elle, l'application retombe sur une limite en mémoire, moins fiable mais fonctionnelle.)

create table if not exists public.rate_limits (
  cle text primary key,            -- empreinte SHA-256 (jamais l'IP ou l'email en clair)
  compteur integer not null,
  debut timestamptz not null
);

alter table public.rate_limits enable row level security;
revoke all on table public.rate_limits from anon, authenticated;

-- Fenêtre fixe : renvoie true si l'appel est autorisé, false si la limite est atteinte.
create or replace function public.consommer_limite(
  p_cle text,
  p_max integer,
  p_fenetre_secondes integer
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  nouveau_compteur integer;
begin
  insert into public.rate_limits as rl (cle, compteur, debut)
  values (p_cle, 1, now())
  on conflict (cle) do update set
    compteur = case
      when rl.debut < now() - make_interval(secs => p_fenetre_secondes) then 1
      else rl.compteur + 1
    end,
    debut = case
      when rl.debut < now() - make_interval(secs => p_fenetre_secondes) then now()
      else rl.debut
    end
  returning compteur into nouveau_compteur;

  -- Nettoyage occasionnel des entrées périmées.
  if random() < 0.01 then
    delete from public.rate_limits where debut < now() - interval '1 day';
  end if;

  return nouveau_compteur <= p_max;
end;
$$;

revoke all on function public.consommer_limite(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consommer_limite(text, integer, integer) to service_role;
