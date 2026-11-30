# Paiements Chariow

La configuration complète (deux formules Essentiel 10 USD et Pro 20 USD, Pulse, variables
d'environnement, sécurité du webhook) est décrite dans la section **4. Abonnements Chariow** du
[README](README.md#4-abonnements-chariow).

Points clés :

- deux produits Chariow publiés de type **License**, prix fixe `one_time` : un pour Essentiel, un pour Pro
  (`CHARIOW_PRODUCT_ID_BASIQUE`, `CHARIOW_PRODUCT_ID_PRO`) ;
- le Pulse pointe vers `https://<domaine>/api/chariow/webhook` avec `successful.sale`, `failed.sale`,
  `refunded.sale` ;
- `CHARIOW_API_KEY` et `CHARIOW_WEBHOOK_SECRET` restent côté serveur, jamais dans le navigateur ;
- Chariow ne propose pas de bac à sable : tester d'abord avec **Send test pulse** (aucun effet), puis avec
  un produit temporaire à faible montant.
