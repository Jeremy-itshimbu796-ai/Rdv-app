import type { Traducteur } from "@/lib/i18n/traduire";
import { pluriel } from "@/lib/i18n/traduire";
import { etatFidelite } from "@/lib/fidelite";
import { BoutonOffrir } from "./boutons-fidelite";

/** Carte de fidélité affichée sur la fiche client (cases cochées + récompense à offrir). */
export function CarteFidelite({
  t,
  clientId,
  visites,
  seuil,
  utilisees,
  recompense,
}: {
  t: Traducteur;
  clientId: string;
  visites: number;
  seuil: number;
  utilisees: number;
  recompense: string;
}) {
  const etat = etatFidelite(visites, seuil, utilisees);
  return (
    <section className="dash-card fidelite-carte" aria-label={t("fidelite.carte.titre")}>
      <div className="fidelite-entete">
        <h2>{t("fidelite.carte.titre")}</h2>
        <span className="fidelite-compte">{t("fidelite.carte.compte", { n: etat.progression, total: seuil })}</span>
      </div>
      <ol className="fidelite-cases" aria-hidden="true">
        {Array.from({ length: seuil }, (_, i) => (
          <li key={i} className={i < etat.progression ? "fidelite-case-pleine" : undefined}>
            {i === seuil - 1 ? "🎁" : ""}
          </li>
        ))}
      </ol>
      {etat.disponibles > 0 ? (
        <div className="fidelite-gagnee">
          <p>
            <strong>{pluriel(t, "fidelite.carte.gagnees", etat.disponibles)}</strong> {recompense}
          </p>
          <BoutonOffrir clientId={clientId} />
        </div>
      ) : (
        <p className="dash-muted">{pluriel(t, "fidelite.carte.restantes", etat.restantes, { recompense })}</p>
      )}
    </section>
  );
}
