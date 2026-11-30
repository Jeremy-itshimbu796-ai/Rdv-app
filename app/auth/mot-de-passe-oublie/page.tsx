"use client";

import { useFormState, useFormStatus } from "react-dom";
import { CalendarIcon } from "@/components/Icons";
import SpotlightCard from "@/components/SpotlightCard";
import { demanderReinitialisation, type EtatAuth } from "../actions";
import "../auth.css";

const ETAT_INITIAL: EtatAuth = { erreur: null, info: null };

function BoutonEnvoyer() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="auth-submit" disabled={pending} aria-busy={pending}>
      {pending ? "Envoi…" : "Envoyer le lien"}
    </button>
  );
}

export default function MotDePasseOubliePage() {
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
              <h1>Email envoyé</h1>
              <p className="sub" role="status">
                {etat.info}
              </p>
              <p className="auth-switch">
                <a href="/auth/connexion">Retour à la connexion</a>
              </p>
            </>
          ) : (
            <>
              <h1>Mot de passe oublié</h1>
              <p className="sub">Saisissez votre email : nous vous enverrons un lien pour en choisir un nouveau.</p>

              <form action={action}>
                {etat.erreur && (
                  <p className="auth-erreur" role="alert">
                    {etat.erreur}
                  </p>
                )}

                <div className="auth-champ">
                  <label htmlFor="oubli-email">Email</label>
                  <input id="oubli-email" name="email" type="email" required autoComplete="email" inputMode="email" />
                </div>

                <BoutonEnvoyer />
              </form>

              <p className="auth-switch">
                <a href="/auth/connexion">Retour à la connexion</a>
              </p>
            </>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}
