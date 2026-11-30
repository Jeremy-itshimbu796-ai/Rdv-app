"use client";

import { useFormState, useFormStatus } from "react-dom";
import { creerBusiness, type EtatCreationBusiness } from "./actions";

const ETAT_INITIAL: EtatCreationBusiness = { erreur: null };

function BoutonCreer() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="dash-btn dash-btn-primary" disabled={pending}>
      {pending ? "Création…" : "Créer le commerce"}
    </button>
  );
}

export function FormulaireBusiness() {
  const [etat, action] = useFormState(creerBusiness, ETAT_INITIAL);

  return (
    <form action={action} className="dash-card dash-form">
      {etat.erreur && (
        <p className="dash-error" role="alert">
          {etat.erreur}
        </p>
      )}

      <label>
        Nom du commerce
        <input type="text" name="nom" required minLength={2} maxLength={120} placeholder="Ex : Salon Belle Époque" />
      </label>

      <label>
        Lien public (slug)
        <input
          type="text"
          name="slug"
          required
          minLength={3}
          maxLength={80}
          placeholder="ex : belle-epoque"
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          title="Lettres minuscules, chiffres et tirets uniquement"
        />
      </label>

      <label>
        Téléphone WhatsApp
        <input type="tel" name="telephone" required placeholder="+243XXXXXXXXX" />
      </label>

      <label>
        Email (servira à se connecter)
        <input type="email" name="email" required placeholder="proprietaire@email.com" autoComplete="off" />
      </label>

      <label>
        Mot de passe temporaire
        <input
          type="text"
          name="password"
          required
          minLength={8}
          maxLength={72}
          placeholder="À transmettre au commerçant"
          autoComplete="new-password"
        />
      </label>

      <label>
        Durée de l&apos;essai gratuit (jours)
        <input type="number" name="jours_essai" required min={1} max={90} defaultValue={14} />
      </label>

      <BoutonCreer />
    </form>
  );
}
