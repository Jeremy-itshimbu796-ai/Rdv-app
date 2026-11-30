import "./subscription.css";
import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { formaterDate } from "@/lib/format";
import { commencerPaiement } from "./actions";
import { SubscribeButton } from "./subscribe-button";
import { PLANS as FORMULES, facturationChariow } from "@/lib/plans";
import { formaterMontant } from "@/lib/format";

const PLANS = [
  {
    id: "basique",
    nom: FORMULES.basique.nom,
    prix: FORMULES.basique.prix,
    description: "Pour démarrer avec une gestion simple de vos rendez-vous.",
    avantages: [
      "Page de réservation en ligne illimitée",
      "Gestion des services et des horaires",
      "Rappel manuel (vous envoyez vous-même)",
      "Tableau de bord complet",
    ],
    populaire: false,
  },
  {
    id: "pro",
    nom: FORMULES.pro.nom,
    prix: FORMULES.pro.prix,
    description: "Pour ne plus jamais penser aux rappels — tout est automatique.",
    avantages: [
      "Tout ce qui est inclus dans Essentiel",
      "Rappel WhatsApp automatique (24h et 1h avant)",
      "Réduction des rendez-vous manqués",
      "Support prioritaire",
    ],
    populaire: true,
  },
] as const;

const LIBELLES_PAIEMENT: Record<string, string> = {
  pending: "En attente",
  successful: "Réussi",
  failed: "Échoué",
  cancelled: "Annulé",
  refunded: "Remboursé",
};

export default async function AbonnementPage({ searchParams }: { searchParams: { paiement?: string } }) {
  const business = await exigerBusiness();

  const { data: paiements } = await createClient()
    .from("subscription_payments")
    .select("id, montant, devise, statut, methode_paiement, periode_fin, plan_id, created_at")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })
    .limit(10);

  const paiementActif = paiements?.find(
    (paiement) =>
      paiement.statut === "successful" && paiement.periode_fin && new Date(paiement.periode_fin) > new Date(),
  );
  // Paiements antérieurs à la colonne plan_id : formule unique à 20 $ = Pro.
  const planActifId = paiementActif ? (paiementActif.plan_id ?? "pro") : null;
  const essaiEnCours = business.plan === "trial" && new Date(business.trial_ends_at) > new Date();
  const statut =
    business.plan === "suspended"
      ? "Suspendu"
      : paiementActif
        ? `Actif · ${PLANS.find((p) => p.id === planActifId)?.nom ?? "Pro"}`
        : essaiEnCours
          ? "Essai gratuit"
          : business.plan === "trial"
            ? "Essai terminé"
            : "Abonnement expiré";
  const retourPaiement = searchParams.paiement === "retour";

  return (
    <div className="subscription-page">
      <div className="subscription-heading">
        <div>
          <h1>Abonnement</h1>
          <p>Gardez votre page de réservation et vos rappels WhatsApp actifs.</p>
        </div>
        <span
          className={`dash-badge ${paiementActif ? "dash-badge-confirme" : essaiEnCours ? "dash-badge-termine" : "dash-badge-annule"}`}
        >
          {statut}
        </span>
      </div>

      {retourPaiement && !paiementActif && (
        <div className="dash-trial-alert" role="status">
          <div>
            <strong>Paiement en cours de vérification.</strong>
            <span>
              {" "}
              Votre abonnement sera activé automatiquement dès la confirmation de Chariow (en général moins d&apos;une
              minute). Actualisez la page dans un instant.
            </span>
          </div>
        </div>
      )}
      {retourPaiement && paiementActif && (
        <div className="dash-trial-alert" role="status">
          <div>
            <strong>Merci, votre abonnement est actif.</strong>
          </div>
        </div>
      )}

      <section className="subscription-plans-grid">
        {PLANS.map((plan) => {
          const estPlanActif = planActifId === plan.id;
          return (
            <div key={plan.id} className={`subscription-plan-card ${plan.populaire ? "populaire" : ""}`}>
              {plan.populaire && <span className="subscription-badge-populaire">Le plus choisi</span>}

              <span className="eyebrow">{plan.nom}</span>
              <div className="subscription-price">
                <strong>{plan.prix} $</strong>
                <span>/ mois</span>
              </div>
              {facturationChariow(plan.id).devise !== "USD" && (
                <p className="subscription-prix-local">
                  soit {formaterMontant(facturationChariow(plan.id).montant, facturationChariow(plan.id).devise)} par
                  Mobile Money ou carte
                </p>
              )}
              <p className="subscription-plan-desc">{plan.description}</p>

              <ul className="subscription-avantages">
                {plan.avantages.map((avantage) => (
                  <li key={avantage}>
                    <span className="check-icon">✓</span>
                    {avantage}
                  </li>
                ))}
              </ul>

              <SubscribeButton
                action={commencerPaiement.bind(null, plan.id)}
                label={estPlanActif ? "Renouveler pour un mois" : `Choisir ${plan.nom}`}
              />
            </div>
          );
        })}
      </section>

      {paiementActif?.periode_fin && (
        <p className="subscription-renewal">
          Votre accès est actif jusqu’au {formaterDate(paiementActif.periode_fin, business.fuseau_horaire)}.
        </p>
      )}

      <section className="subscription-history">
        <h2>Historique des paiements</h2>
        {!paiements?.length ? (
          <div className="dash-empty">Aucun paiement enregistré pour le moment.</div>
        ) : (
          <div className="subscription-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Formule</th>
                  <th>Montant</th>
                  <th>Méthode</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {paiements.map((paiement) => (
                  <tr key={paiement.id}>
                    <td data-label="Date">{formaterDate(paiement.created_at, business.fuseau_horaire)}</td>
                    <td data-label="Formule">{PLANS.find((p) => p.id === (paiement.plan_id ?? "pro"))?.nom ?? "—"}</td>
                    <td data-label="Montant" className="mono">
                      {formaterMontant(paiement.montant, paiement.devise)}
                    </td>
                    <td data-label="Méthode">{paiement.methode_paiement ?? "—"}</td>
                    <td data-label="Statut">
                      <span
                        className={`dash-badge ${paiement.statut === "successful" ? "dash-badge-confirme" : paiement.statut === "failed" ? "dash-badge-annule" : "dash-badge-termine"}`}
                      >
                        {LIBELLES_PAIEMENT[paiement.statut] ?? paiement.statut}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
