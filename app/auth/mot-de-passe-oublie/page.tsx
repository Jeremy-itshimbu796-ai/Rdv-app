"use client";

import { useFormState, useFormStatus } from "react-dom";
import { CalendarIcon } from "@/components/Icons";
import SpotlightCard from "@/components/SpotlightCard";
import { demanderReinitialisation, type EtatAuth } from "../actions";
import "../auth.css";
import { useT } from "@/components/i18n/LangueProvider";

const ETAT_INITIAL: EtatAuth = { erreur: null, info: null };

function BoutonEnvoyer() {
  const t = useT();
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="auth-submit" disabled={pending} aria-busy={pending}>
      {pending ? t("auth.oubli.envoi") : t("auth.oubli.envoyer")}
    </button>
  );
}

export default function MotDePasseOubliePage() {
  const t = useT();
  const [etat, action] = useFormState(demanderReinitialisation, ETAT_INITIAL);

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
          {etat.info ? (
            <>
              <h1>{t("auth.oubli.envoye")}</h1>
              <p className="sub" role="status">
                {etat.info}
              </p>
              <p className="auth-switch">
                <a href="/auth/connexion">{t("auth.oubli.retour")}</a>
              </p>
            </>
          ) : (
            <>
              <h1>{t("auth.oubli.titre")}</h1>
              <p className="sub">{t("auth.oubli.texte")}</p>

              <form action={action}>
                {etat.erreur && (
                  <p className="auth-erreur" role="alert">
                    {etat.erreur}
                  </p>
                )}

                <div className="auth-champ">
                  <label htmlFor="oubli-email">{t("auth.email")}</label>
                  <input id="oubli-email" name="email" type="email" required autoComplete="email" inputMode="email" />
                </div>

                <BoutonEnvoyer />
              </form>

              <p className="auth-switch">
                <a href="/auth/connexion">{t("auth.oubli.retour")}</a>
              </p>
            </>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}
