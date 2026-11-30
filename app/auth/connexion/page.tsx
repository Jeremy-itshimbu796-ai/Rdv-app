import { CalendarIcon } from "@/components/Icons";
import SpotlightCard from "@/components/SpotlightCard";
import { cheminInterne } from "@/lib/auth-utils";
import { FormulaireConnexion } from "./formulaire-connexion";
import "../auth.css";

const MESSAGES: Record<string, string> = {
  lien: "Ce lien a expiré ou a déjà été utilisé. Connectez-vous ou demandez un nouveau lien.",
  inscription: "Votre compte est créé. Confirmez votre adresse email, puis connectez-vous.",
  mdp: "Votre mot de passe a été modifié. Connectez-vous avec le nouveau.",
};

export default function ConnexionPage({
  searchParams,
}: {
  searchParams: { redirect?: string; erreur?: string; info?: string };
}) {
  const redirect = cheminInterne(searchParams.redirect);
  const cle = searchParams.erreur ?? searchParams.info ?? "";
  const message = MESSAGES[cle] ?? null;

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
          <h1>Content de vous revoir</h1>
          <p className="sub">Connectez-vous pour retrouver votre espace.</p>

          <FormulaireConnexion redirect={redirect} message={message} />

          <p className="auth-switch" style={{ marginTop: "8px" }}>
            <a href="/auth/mot-de-passe-oublie">Mot de passe oublié ?</a>
          </p>

          <p className="auth-switch">
            Pas encore de compte ? <a href="/auth/inscription">Créer mon espace</a>
          </p>
        </SpotlightCard>
      </div>
    </div>
  );
}
