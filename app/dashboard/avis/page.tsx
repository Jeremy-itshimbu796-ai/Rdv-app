import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { FUSEAU_PAR_DEFAUT, formaterDate } from "@/lib/format";
import { BoutonPublication } from "./bouton-publication";
import { obtenirLangue, obtenirTraducteur } from "@/lib/i18n/serveur";
import { localeIntl } from "@/lib/i18n/config";
import { pluriel } from "@/lib/i18n/traduire";

type LigneAvis = {
  id: string;
  prenom: string;
  note: number;
  commentaire: string | null;
  publie: boolean;
  created_at: string;
  client_id: string | null;
};

export default async function AvisPage() {
  const langue = obtenirLangue();
  const t = obtenirTraducteur(langue);
  const locale = localeIntl(langue);
  const business = await exigerBusiness();
  const fuseau = business.fuseau_horaire || FUSEAU_PAR_DEFAUT;

  const { data, error } = await createClient()
    .from("avis")
    .select("id, prenom, note, commentaire, publie, created_at, client_id")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error("AVIS_INDISPONIBLES");

  const avis = (data ?? []) as LigneAvis[];
  const moyenne = avis.length ? avis.reduce((t, a) => t + a.note, 0) / avis.length : 0;
  const repartition = [5, 4, 3, 2, 1].map((n) => ({ note: n, nb: avis.filter((a) => a.note === n).length }));

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <h1>{t("avisPro.titre")}</h1>
          <p className="dash-muted">
            {t("avisPro.intro")}
            de réservation.
          </p>
        </div>
        <Link
          href={`/${business.slug}#avis`}
          className="dash-btn dash-btn-secondary"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("avisPro.voirPage")}
        </Link>
      </div>

      {avis.length === 0 ? (
        <div className="dash-empty">{t("avisPro.aucun")}</div>
      ) : (
        <>
          <div className="avis-resume dash-card">
            <div className="avis-resume-note">
              <strong>{moyenne.toLocaleString(locale, { maximumFractionDigits: 1 })}</strong>
              <span className="avis-resume-etoiles" aria-hidden="true">
                {"★".repeat(Math.round(moyenne))}
                <span>{"★".repeat(5 - Math.round(moyenne))}</span>
              </span>
              <span className="dash-muted">{pluriel(t, "avisPro.nombre", avis.length)}</span>
            </div>
            <ul className="avis-repartition" aria-label={t("avisPro.repartition")}>
              {repartition.map((r) => (
                <li key={r.note}>
                  <span>{r.note} ★</span>
                  <span className="avis-barre" aria-hidden="true">
                    <span style={{ inlineSize: `${avis.length ? (r.nb / avis.length) * 100 : 0}%` }} />
                  </span>
                  <span className="dash-muted">{r.nb}</span>
                </li>
              ))}
            </ul>
          </div>

          <ul className="avis-liste">
            {avis.map((a) => (
              <li key={a.id} className={a.publie ? "" : "avis-masque"}>
                <div className="avis-liste-entete">
                  <div>
                    {a.client_id ? (
                      <Link href={`/dashboard/clients/${a.client_id}`} className="dash-strong-link">
                        {a.prenom}
                      </Link>
                    ) : (
                      <strong>{a.prenom}</strong>
                    )}
                    <span className="avis-liste-etoiles" aria-label={t("avisPro.surCinq", { note: a.note })}>
                      {"★".repeat(a.note)}
                      <span aria-hidden="true">{"★".repeat(5 - a.note)}</span>
                    </span>
                  </div>
                  <span className="dash-muted">{formaterDate(a.created_at, fuseau, locale)}</span>
                </div>
                {a.commentaire ? <p>{a.commentaire}</p> : <p className="dash-muted">{t("avisPro.sansCommentaire")}</p>}
                <BoutonPublication avisId={a.id} publie={a.publie} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
