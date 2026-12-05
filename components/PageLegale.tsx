import { CalendarIcon } from "@/components/Icons";
import { SelecteurLangue } from "@/components/i18n/SelecteurLangue";
import { CONTACT_TONAPP } from "@/lib/contact";
import { obtenirTraducteur } from "@/lib/i18n/serveur";
import { enListe } from "@/lib/i18n/traduire";
import "@/app/legal.css";

/**
 * Page légale (confidentialité, conditions) : sections `legal.<page>.sN.titre` / `.texte`,
 * paragraphes séparés par « | » dans les dictionnaires.
 */
export function PageLegale({ page, sections }: { page: "confidentialite" | "conditions"; sections: number }) {
  const t = obtenirTraducteur();
  const contact = { telephone: CONTACT_TONAPP.telephoneAffiche, ville: CONTACT_TONAPP.ville };
  return (
    <main className="legal">
      <header className="legal-entete">
        <a className="lp-logo legal-logo" href="/" aria-label={t("commun.accueilTonApp")}>
          <span className="lp-logo-badge" aria-hidden="true">
            <CalendarIcon size={18} />
          </span>
          TonApp
        </a>
        <SelecteurLangue />
      </header>

      <article className="legal-article">
        <h1>{t(`legal.${page}.titre`)}</h1>
        <p className="legal-maj">{t("legal.miseAJour")}</p>
        <p className="legal-intro">{t(`legal.${page}.intro`)}</p>
        {Array.from({ length: sections }, (_, i) => {
          const cle = `legal.${page}.s${i + 1}`;
          return (
            <section key={cle}>
              <h2>{t(`${cle}.titre`)}</h2>
              {enListe(t(`${cle}.texte`, contact)).map((p, j) => (
                <p key={j}>{p}</p>
              ))}
            </section>
          );
        })}
        <section className="legal-contact">
          <h2>{t("legal.contactTitre")}</h2>
          <p>{t("legal.contactTexte")}</p>
          <p>
            <a href={CONTACT_TONAPP.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp · <span className="mono">{CONTACT_TONAPP.telephoneAffiche}</span>
            </a>{" "}
            — {CONTACT_TONAPP.ville}
          </p>
        </section>
      </article>

      <footer className="legal-pied">
        <a href="/">{t("commun.retourAccueil")}</a>
        <a href={page === "confidentialite" ? "/conditions" : "/confidentialite"}>
          {page === "confidentialite" ? t("legal.lienConditions") : t("legal.lienConfidentialite")}
        </a>
      </footer>
    </main>
  );
}
