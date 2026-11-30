-- Planification de la fonction send-reminders toutes les 15 minutes.
-- À exécuter UNE FOIS à la main dans Supabase > SQL Editor (ce n'est pas une migration :
-- les secrets ne doivent jamais être écrits dans le dépôt).
--
-- Prérequis :
--   1. Extensions pg_cron et pg_net activées (Database > Extensions).
--   2. Fonction déployée : supabase functions deploy send-reminders --no-verify-jwt
--   3. Le même secret dans la fonction : supabase secrets set CRON_SECRET=<valeur longue et aléatoire>
--
-- Étape A — stocker l'URL et le secret dans Supabase Vault (remplacer les valeurs entre <>).
--   Exécuter une seule fois ; pour changer une valeur, utiliser vault.update_secret().
--
-- select vault.create_secret('https://<project-ref>.supabase.co/functions/v1/send-reminders', 'send_reminders_url');
-- select vault.create_secret('<la même valeur que CRON_SECRET>', 'send_reminders_secret');

-- Étape B — (re)créer la tâche planifiée. Idempotent.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule(jobid)
from cron.job
where jobname = 'send-reminders';

select cron.schedule(
  'send-reminders',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'send_reminders_url'),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'send_reminders_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);

-- Vérifications utiles :
--   select * from cron.job where jobname = 'send-reminders';
--   select * from cron.job_run_details order by start_time desc limit 10;
--   select status_code, content from net._http_response order by created desc limit 10;
--   select statut, count(*) from public.reminder_logs group by statut;
