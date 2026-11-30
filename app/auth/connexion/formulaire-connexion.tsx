"use client";

import { useFormState, useFormStatus } from "react-dom";
import { connecter, type EtatAuth } from "../actions";

const ETAT_INITIAL: EtatAuth = { erreur: null, info: null };

function BoutonConnexion() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="auth-submit" disabled={pending} aria-busy={pending}>
      {pending ? "Connexion…" : "Se connecter"}
    </button>
  );
}

export function FormulaireConnexion({ redirect, message }: { redirect: string | null; message: string | null }) {
  const [etat, action] = useFormState(connecter, ETAT_INITIAL);

  return (
    <form action={action} noValidate={false}>
      {message && !etat.erreur && (
        <p className="auth-info" role="status">
          {message}
        </p>
      )}
      {etat.erreur && (
        <p className="auth-erreur" role="alert">
          {etat.erreur}
        </p>
      )}

      {redirect && <input type="hidden" name="redirect" value={redirect} />}

      <div className="auth-champ">
        <label htmlFor="connexion-email">Email</label>
        <input id="connexion-email" name="email" type="email" required autoComplete="email" inputMode="email" />
      </div>

      <div className="auth-champ">
        <label htmlFor="connexion-mdp">Mot de passe</label>
        <input id="connexion-mdp" name="motDePasse" type="password" required autoComplete="current-password" />
      </div>

      <BoutonConnexion />
    </form>
  );
}
