import "./subscription.css";
import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { formaterDate } from "@/lib/format";
import { commencerPaiement } from "./actions";
import { SubscribeButton } from "./subscribe-button";
import { PLANS as FORMULES, facturationChariow } from "@/lib/plans";
import { formaterMontant } from "@/lib/format";
import { obtenirLangue, obtenirTraducteur } from "@/lib/i18n/serveur";
import { localeIntl } from "@/lib/i18n/config";
import { enListe } from "@/lib/i18n/traduire";

const PLANS = [
  { id: "basique", cle: "essentiel", nom: FORMULES.basique.nom, prix: FORMULES.basique.prix, populaire: false },
  { id: "pro", cle: "pro", nom: FORMULES.pro.nom, prix: FORMULES.pro.prix, populaire: true },
] as const;

export default async function AbonnementPage({ searchParams }: { searchParams: { paiement?: string } }) {
  const langue = obtenirLangue();
  const t = obtenirTraducteur(langue);
  const locale = localeIntl(langue);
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
      ? t("abonnement.statuts.suspendu")
      : paiementActif
        ? t("abonnement.statuts.actif", { formule: PLANS.find((p) => p.id === planActifId)?.nom ?? "Pro" })
        : essaiEnCours
          ? t("abonnement.statuts.essai")
          : business.plan === "trial"
            ? t("abonnement.statuts.essaiTermine")
            : t("abonnement.statuts.expire");
  const retourPaiement = searchParams.paiement === "retour";

  return (
    <div className="subscription-page">
      <div className="subscription-heading">
        <div>
          <h1>{t("abonnement.titre")}</h1>
          <p>{t("abonnement.sousTitre")}</p>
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
            <strong>{t("abonnement.verification")}</strong>
            <span> {t("abonnement.verificationDetail")}</span>
          </div>
        </div>
      )}
      {retourPaiement && paiementActif && (
        <div className="dash-trial-alert" role="status">
          <div>
            <strong>{t("abonnement.merci")}</strong>
          </div>
        </div>
      )}

      <section className="subscription-plans-grid">
        {PLANS.map((plan) => {
          const estPlanActif = planActifId === plan.id;
          return (
            <div key={plan.id} className={`subscription-plan-card ${plan.populaire ? "populaire" : ""}`}>
              {plan.populaire && <span className="subscription-badge-populaire">{t("abonnement.plusChoisi")}</span>}

              <span className="eyebrow">{plan.nom}</span>
              <div className="subscription-price">
                <strong>{plan.prix} $</strong>
                <span>{t("abonnement.parMois")}</span>
              </div>
              {facturationChariow(plan.id).devise !== "USD" && (
                <p className="subscription-prix-local">
                  {t("abonnement.soit", {
                    montant: formaterMontant(
                      facturationChariow(plan.id).montant,
                      facturationChariow(plan.id).devise,
                      locale,
                    ),
                  })}
                </p>
              )}
              <p className="subscription-plan-desc">{t(`abonnement.${plan.cle}Description`)}</p>

              <ul className="subscription-avantages">
                {enListe(t(`abonnement.${plan.cle}Avantages`)).map((avantage) => (
                  <li key={avantage}>
                    <span className="check-icon">✓</span>
                    {avantage}
                  </li>
                ))}
              </ul>

              <SubscribeButton
                action={commencerPaiement.bind(null, plan.id)}
                label={estPlanActif ? t("abonnement.renouveler") : t("abonnement.choisir", { formule: plan.nom })}
                pendingLabel={t("abonnement.redirection")}
              />
            </div>
          );
        })}
      </section>

      {paiementActif?.periode_fin && (
        <p className="subscription-renewal">
          {t("abonnement.actifJusqua", {
            date: formaterDate(paiementActif.periode_fin, business.fuseau_horaire, locale),
          })}
        </p>
      )}

      <section className="subscription-history">
        <h2>{t("abonnement.historique")}</h2>
        {!paiements?.length ? (
          <div className="dash-empty">{t("abonnement.aucunPaiement")}</div>
        ) : (
          <div className="subscription-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>{t("abonnement.colDate")}</th>
                  <th>{t("abonnement.colFormule")}</th>
                  <th>{t("abonnement.colMontant")}</th>
                  <th>{t("abonnement.colMethode")}</th>
                  <th>{t("abonnement.colStatut")}</th>
                </tr>
              </thead>
              <tbody>
                {paiements.map((paiement) => (
                  <tr key={paiement.id}>
                    <td data-label={t("abonnement.colDate")}>
                      {formaterDate(paiement.created_at, business.fuseau_horaire, locale)}
                    </td>
                    <td data-label={t("abonnement.colFormule")}>
                      {PLANS.find((p) => p.id === (paiement.plan_id ?? "pro"))?.nom ?? "—"}
                    </td>
                    <td data-label={t("abonnement.colMontant")} className="mono">
                      {formaterMontant(paiement.montant, paiement.devise, locale)}
                    </td>
                    <td data-label={t("abonnement.colMethode")}>{paiement.methode_paiement ?? "—"}</td>
                    <td data-label={t("abonnement.colStatut")}>
                      <span
                        className={`dash-badge ${paiement.statut === "successful" ? "dash-badge-confirme" : paiement.statut === "failed" ? "dash-badge-annule" : "dash-badge-termine"}`}
                      >
                        {t(`statuts.paiement.${paiement.statut}`)}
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
