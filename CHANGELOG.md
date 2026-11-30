# Changelog

## 2026-11-30 — Audit complet

### Sécurité
- Le navigateur ne peut plus modifier son plan ni sa fin d'essai, ni créer de paiement.
- RPC internes réservées à `service_role` ; garde admin côté serveur dans chaque page et Server Action.
- En-têtes de sécurité et CSP réellement appliqués (un seul `next.config.js`).
- Webhook Chariow : validation Zod, anti-rejeu, contrôle de la vente ; limitation de débit partagée.

### Fonctionnel
- Admin : recherche, filtres, pagination, suspension/réactivation, prolongation d'essai, export CSV,
  suppression atomique, suivi des rappels en échec.
- Formules Essentiel (10 $) et Pro (20 $) ; rappels automatiques réservés à l'essai et au Pro.
- Authentification côté serveur, messages en français, redirections protégées par le middleware.
- Heures affichées dans le fuseau du commerce.

### Qualité et UX
- Accents, encodage UTF-8 sans BOM, typage strict sans `any`, ESLint + Prettier, 19 tests.
- CSS unifié (`dash-*`), palette de la charte avec contrastes AA, modale et menu accessibles.
- `loading.tsx` / `error.tsx`, polices `next/font`, page hors ligne PWA.

## 2026-09-01

### Securite et fiabilite
- Ajout d'une migration Supabase versionnee: schema, indexes, RLS, vue publique minimale et fonctions RPC pour les creneaux et les reservations.
- Les rendez-vous et coordonnees clients ne doivent jamais etre lus directement depuis le navigateur public.
- La contrainte d'exclusion PostgreSQL empeche les chevauchements de rendez-vous confirmes, y compris en cas de requetes concurrentes.
- Ajout des schemas Zod partages pour les donnees publiques et les formulaires dashboard.
- Ajout des tests Node/TypeScript des creneaux, executables avec `npm test`.
- Ajout de l'Edge Function WhatsApp avec logs dedupliques et trois tentatives au maximum.
- Ajout des RPC publiques de consultation et annulation par jeton unique.
- Ajout de la bannière dashboard a J-3 et apres expiration de l'essai gratuit.
- Ajout de la page abonnement et du flux Flutterwave: paiement heberge, webhook verifie et historique de paiements.
