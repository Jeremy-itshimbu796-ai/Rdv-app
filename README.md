# TonApp

SaaS de prise de rendez-vous en ligne avec confirmations et rappels WhatsApp, pour les indépendants en RDC
(salons, cliniques, ateliers…). Chaque commerce a une page publique `/<slug>` où ses clients réservent en
4 étapes, sans compte.

**Stack** : Next.js 14 (App Router, Server Actions) · TypeScript strict · Supabase (Postgres, Auth, RLS,
Storage, Edge Functions, pg_cron) · Chariow (paiement Mobile Money / carte) · WhatsApp Business Cloud API ·
next-pwa · déploiement Vercel.

---

## 1. Installation locale

Prérequis : Node.js 20+ (22+ recommandé pour les tests), un projet Supabase.

```bash
npm install
cp .env.example .env.local   # puis remplir les valeurs
npm run dev                  # http://localhost:3000
```

| Commande               | Rôle                                                                     |
| ---------------------- | ------------------------------------------------------------------------ |
| `npm run dev`          | serveur de développement                                                 |
| `npm run build`        | build de production (vérifie aussi les types)                            |
| `npm test`             | tests unitaires : créneaux, validation, webhook Chariow, export CSV      |
| `npm run lint`         | ESLint (`next/core-web-vitals` + Prettier)                               |
| `npm run format`       | formate le code avec Prettier (`format:check` pour vérifier seulement)   |
| `npm run verifier`     | tout enchaîner avant un déploiement : types, lint, format, tests, build  |

Les fichiers sont en **UTF-8 sans BOM** avec fins de ligne LF (voir `.editorconfig`). Le texte affiché
aux utilisateurs est en français, avec accents.

## 2. Variables d'environnement

Toutes les variables sont décrites dans [`.env.example`](.env.example).

**Vercel** (Settings → Environment Variables) :

| Variable                        | Public ? | Rôle                                                         |
| ------------------------------- | -------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_APP_URL`           | oui      | URL du site sans `/` final (liens email, retour de paiement)  |
| `NEXT_PUBLIC_SUPABASE_URL`      | oui      | URL du projet Supabase                                       |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | oui      | clé `anon` Supabase                                          |
| `SUPABASE_SERVICE_ROLE_KEY`     | **non**  | clé `service_role` : admin, paiements, inscription, limites  |
| `ADMIN_EMAILS`                  | non      | emails autorisés sur `/admin`, séparés par des virgules      |
| `CHARIOW_API_KEY`               | **non**  | clé API Chariow                                              |
| `CHARIOW_PRODUCT_ID_BASIQUE`    | non      | produit Chariow « Essentiel » à 10 USD                       |
| `CHARIOW_PRODUCT_ID_PRO`        | non      | produit Chariow « Pro » à 20 USD                             |
| `CHARIOW_WEBHOOK_SECRET`        | **non**  | secret de signature du Pulse Chariow (`whsec_…`)             |

**Secrets de la fonction Edge** (`supabase secrets set …`, pas dans Vercel) : `META_WHATSAPP_TOKEN`,
`META_WHATSAPP_PHONE_NUMBER_ID`, `META_WHATSAPP_CONFIRMATION_TEMPLATE`, `META_WHATSAPP_REMINDER_TEMPLATE`,
`APP_URL`, `CRON_SECRET`.

> Ne jamais versionner `.env.local`, ne jamais préfixer une clé secrète par `NEXT_PUBLIC_`.
> Le module `lib/supabase-admin.ts` est marqué `server-only` : l'importer dans un composant client fait
> échouer le build.

## 3. Base de données Supabase

Les migrations sont dans [`supabase/migrations`](supabase/migrations), à appliquer **dans l'ordre**. Elles
sont idempotentes (on peut les relancer sans risque).

| Fichier                                | Contenu                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------- |
| `202609010001_initial_schema.sql`      | tables, RLS, RPC publiques de réservation, anti-chevauchement              |
| `202609010002_abonnements.sql`         | table `subscription_payments`                                              |
| `202609030001_chariow_payments.sql`    | passage à Chariow, `business_est_accessible`                               |
| `202609040001_business_visuals.sql`    | logo, bannière, bucket `business-assets`                                   |
| `202609070001_fix_reminder_logs_…sql`  | correction de la colonne `type_rappel`                                     |
| `202611300001_securite_lot1.sql`       | protection du plan/essai, droits des RPC, cascades, suppression atomique   |
| `202611300002_paiements_rappels.sql`   | anti-rejeu webhook, formules, planification et verrouillage des rappels    |
| `202611300003_rate_limits.sql`         | limitation de débit partagée (connexion, inscription, réservation…)        |
| `202612020001_phase1_agenda_clients.sql` | fiches clients, indisponibilités, alertes au pro, suivi des annulations  |
| `202612030001_phase2_deplacement_avis.sql` | déplacement par le client, avis clients, demande d'avis automatique |
| `202612040001_phase3_equipe.sql` | employés, créneaux par employé, choix du praticien, flux iCal |
| `202612050001_localisation.sql` | position GPS, repères, ville/commune, photo de la devanture |

Deux façons de les appliquer :

```bash
# a) Supabase CLI
npx supabase link --project-ref <project-ref>
npx supabase db push

# b) à la main : copier chaque fichier dans Supabase > SQL Editor, dans l'ordre.
```

Puis régénérer les types TypeScript :

```bash
npx supabase gen types typescript --linked --schema public > lib/database.types.ts
```

> Sous Windows PowerShell 5, la redirection `>` écrit en UTF-16 : utiliser
> `... | Out-File -Encoding utf8 lib/database.types.ts` ou lancer la commande depuis Git Bash.

**Auth** (Authentication → URL Configuration) : ajouter `https://<domaine>/auth/callback` et
`https://<domaine>/auth/nouveau-mot-de-passe` aux *Redirect URLs*.

### Sécurité des données (résumé)

- RLS activée sur toutes les tables ; un commerçant ne voit que ses propres données.
- Le navigateur ne peut modifier ni `plan`, ni `trial_ends_at` (trigger `proteger_champs_facturation`),
  ni créer de paiement. Les paiements sont écrits par le serveur uniquement.
- Les fonctions internes (`activer_abonnement`, `admin_supprimer_business`, `planifier_rappels`, …) ne
  sont exécutables que par `service_role`.
- `/admin` : vérification côté serveur dans le layout, dans chaque page et dans chaque Server Action
  (`lib/admin-auth.ts`), à partir de `ADMIN_EMAILS`.

## 4. Abonnements Chariow

Deux formules : **Essentiel** (10 USD/mois, rappels manuels) et **Pro** (20 USD/mois, rappels WhatsApp
automatiques). Un nouveau commerce démarre avec **14 jours d'essai** (rappels automatiques inclus).

1. Dans Chariow, créer deux produits publiés de type **License**, prix fixe `one_time`, à 10 et 20 USD.
2. **Automations → Pulses** : URL `https://<domaine>/api/chariow/webhook`, événements `successful.sale`,
   `failed.sale`, `refunded.sale`. Copier le *Signing secret* dans `CHARIOW_WEBHOOK_SECRET`.
3. Le webhook vérifie la signature HMAC, valide le contenu (Zod), ignore les livraisons déjà traitées
   (table `webhook_deliveries`), relit la vente chez Chariow (produit, montant, devise), puis active
   l'abonnement pour un mois. Un remboursement retire l'accès.

Test : **Send test pulse** dans Chariow doit répondre `200 {"received":true,"test":true}` sans rien activer.

## 5. Rappels WhatsApp

1. Faire approuver dans Meta les modèles français `appointment_confirmation` (4 variables : nom, service,
   date/heure, lien d'annulation) et `appointment_reminder` (3 variables : nom, service, date/heure).
2. Secrets puis déploiement :

   ```bash
   npx supabase secrets set META_WHATSAPP_TOKEN=... META_WHATSAPP_PHONE_NUMBER_ID=... \
     META_WHATSAPP_CONFIRMATION_TEMPLATE=appointment_confirmation \
     META_WHATSAPP_REMINDER_TEMPLATE=appointment_reminder \
     APP_URL=https://<domaine> CRON_SECRET=<valeur-longue-et-aleatoire>
   npx supabase functions deploy send-reminders --no-verify-jwt
   ```

3. Planifier l'exécution toutes les 15 minutes : suivre [`supabase/cron/send-reminders.sql`](supabase/cron/send-reminders.sql)
   (URL et secret stockés dans Supabase Vault, jamais dans le dépôt).

Alerte au professionnel (facultative) : faire approuver un 3ᵉ modèle, par exemple `nouvelle_reservation_pro`
(4 variables : nom du client, prestation, date/heure, numéro du client), puis
`npx supabase secrets set META_WHATSAPP_PRO_TEMPLATE=nouvelle_reservation_pro`. Sans ce modèle, les alertes
restent visibles dans la cloche du tableau de bord.

Demande d'avis automatique (facultative) : modèle `demande_avis` (3 variables : prénom, nom du commerce, lien),
puis `npx supabase secrets set META_WHATSAPP_AVIS_TEMPLATE=demande_avis`. Sans ce modèle, le professionnel
envoie la demande en un clic depuis l'agenda (« Demander un avis sur WhatsApp »).

Fonctionnement : confirmation dès la réservation ; rappels 24 h et 1 h avant pour les commerces en essai
ou en Pro ; rien pour un commerce suspendu ou expiré ; heure affichée dans le fuseau du commerce ;
3 tentatives maximum (15 min, 1 h, 4 h). Les échecs sont journalisés dans `reminder_logs` et visibles dans
la vue d'ensemble admin.

Suivi : `select statut, count(*) from reminder_logs group by statut;` et
`select * from cron.job_run_details order by start_time desc limit 10;`.

## 6. Déploiement Vercel

1. Importer le dépôt dans Vercel (framework Next.js détecté automatiquement).
2. Renseigner les variables de la section 2 pour *Production* (et *Preview* si besoin).
3. Appliquer les migrations **avant** de déployer un code qui en dépend.
4. Après déploiement : tester une réservation publique, un « Send test pulse » Chariow et l'accès `/admin`.

En-têtes de sécurité (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy) : `next.config.js`.

## 7. Espace professionnel

- **Agenda** (`/dashboard/agenda`) : vues jour et semaine dans le fuseau du commerce, création au clic sur un
  créneau libre, modification et déplacement, « client venu / absent », annulation, créneaux bloqués (pauses,
  congés) que la réservation en ligne respecte.
- **Clients** (`/dashboard/clients`) : une fiche par numéro WhatsApp, créée automatiquement à chaque
  réservation (trigger SQL `lier_client_rendez_vous`) ; historique, absences, notes privées.
- **Notifications** : la cloche liste les réservations en ligne et les annulations des 14 derniers jours.
- **Bien démarrer** : liste guidée sur l'accueil du tableau de bord, masquable.
- **Mon rendez-vous** (`/rdv/<lien privé>`, envoyé sur WhatsApp ; l'ancien `/annulation/…` mène à la même page) :
  le client déplace (jusqu'au délai choisi dans Paramètres, 3 fois maximum), annule, ou note sa visite.
- **Avis** (`/dashboard/avis`) : note sur 5 et commentaire, affichés sur la page publique (masquables) ;
  bouton « Demander un avis sur WhatsApp » dans l'agenda ; renvoi vers Google pour 4 ou 5 étoiles.
- **Partager ma page** (`/dashboard/partager`) : affiche imprimable avec QR code, partage WhatsApp.
- **Statistiques** (`/dashboard/statistiques`) : chiffre d'affaires, absences, prestations, jours et heures.
- **Équipe** (`/dashboard/equipe`) : employés avec couleur, prestations réalisées et horaires propres
  (facultatifs). Le chevauchement est interdit par employé ; sans employé, tout fonctionne comme avant.
  Agenda : une colonne par employé (vue jour) et filtre par employé. Réservation : étape « Avec qui ? »
  (ou « Peu importe » : l'employé éligible le moins chargé ce jour-là).
- **Localisation** (Paramètres > Localisation) : position GPS (« Je suis dans mon commerce »), carte
  OpenStreetMap (Leaflet) pour ajuster, repères, commune/ville, photo de la devanture, fuseau horaire
  (Lubumbashi UTC+2 / Kinshasa UTC+1, suggéré d'après la position). La page publique et « Mon rendez-vous »
  affichent « Comment venir » : itinéraire Google Maps / Waze, partage WhatsApp, appel, code Plus.
- **Agenda Google** (Paramètres > Agenda Google) : flux iCal privé `/api/calendrier/<jeton>.ics`
  (option `?employe=<id>`), à ajouter dans Google Agenda « À partir de l'URL ». Jeton régénérable.

## 8. Structure

```
app/
  [slug]/           page publique de réservation (4 étapes)
  annulation/       annulation par lien unique
  auth/             connexion, inscription, mot de passe (Server Actions dans actions.ts)
  dashboard/        espace commerçant
  admin/            back-office (commerces, paiements, export CSV)
  api/chariow/      webhook de paiement
  hors-ligne/       page affichée par le service worker sans réseau
components/         composants partagés (Modal, Badge, Toast, DashboardShell…)
lib/                accès Supabase, validation Zod, formules, formats, limites de débit
supabase/           migrations SQL, fonction Edge send-reminders, script cron
tests/              tests unitaires (node:test)
```

## 9. PWA

Manifeste : `public/manifest.json`. Le service worker (généré au build par next-pwa, non versionné) met en
cache uniquement les fichiers statiques : aucune page privée n'est stockée sur l'appareil. Hors ligne,
l'utilisateur voit `/hors-ligne`.
