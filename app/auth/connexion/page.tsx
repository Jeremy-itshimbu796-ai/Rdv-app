import { CalendarIcon } from "@/components/Icons";
import SpotlightCard from "@/components/SpotlightCard";
import { cheminInterne } from "@/lib/auth-utils";
import { FormulaireConnexion } from "./formulaire-connexion";
import "../auth.css";
import { obtenirTraducteur } from "@/lib/i18n/serveur";
import { BoutonGoogle } from "@/components/BoutonGoogle";

const MESSAGES = ["lien", "inscription", "mdp"];

export default function ConnexionPage({
  searchParams,
}: {
  searchParams: { redirect?: string; erreur?: string; info?: string };
}) {
  const redirect = cheminInterne(searchParams.redirect);
  const cle = searchParams.erreur ?? searchParams.info ?? "";
  const t = obtenirTraducteur();
  const message = MESSAGES.includes(cle) ? t(`auth.messages.${cle}`) : null;

  return (
    <div className="auth-shell">
      <a href="/" className="auth-logo">
        <span className="badge auth-logo-badge">
          <CalendarIcon size={20} style={{ color: "var(--ink)" }} />
        </span>
        TonApp
      </a>

      <div className="anim-entree">
        <SpotlightCard className="auth-card" spotlightColor="rgba(79, 168, 155, 0.2)">
          <h1>{t("auth.contentRevoir")}</h1>
          <p className="sub">{t("auth.connectezVous")}</p>

          <BoutonGoogle suite={redirect ?? "/dashboard"} />
          <FormulaireConnexion redirect={redirect} message={message} />

          <p className="auth-switch" style={{ marginTop: "8px" }}>
            <a href="/auth/mot-de-passe-oublie">{t("auth.oublie")}</a>
          </p>

          <p className="auth-switch">
            {t("auth.pasDeCompte")} <a href="/auth/inscription">{t("auth.creerEspace")}</a>
          </p>
        </SpotlightCard>
      </div>
    </div>
  );
}
