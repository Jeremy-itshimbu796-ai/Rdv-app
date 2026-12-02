"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import { modifierClient } from "../actions";

export function FicheClientForm({
  clientId,
  nom,
  telephone,
  notes,
}: {
  clientId: string;
  nom: string;
  telephone: string;
  notes: string;
}) {
  const [pending, startTransition] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const showToast = useToast();
  const router = useRouter();

  function soumettre(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setErreur(null);
    startTransition(async () => {
      const resultat = await modifierClient(clientId, formData);
      if (!resultat.success) {
        setErreur(resultat.error);
        return;
      }
      showToast("success", "Fiche client enregistrée.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={soumettre}>
      {erreur && (
        <p className="form-error" role="alert">
          {erreur}
        </p>
      )}
      <div className="form-group">
        <label className="form-label" htmlFor="client-nom">
          Nom
        </label>
        <input id="client-nom" name="nom" className="form-input" defaultValue={nom} required maxLength={120} />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="client-tel">
          Numéro WhatsApp
        </label>
        <input
          id="client-tel"
          name="telephone"
          type="tel"
          inputMode="tel"
          className="form-input"
          defaultValue={telephone}
          required
        />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="client-notes">
          Notes privées
        </label>
        <textarea
          id="client-notes"
          name="notes"
          rows={4}
          maxLength={2000}
          className="form-input form-textarea"
          defaultValue={notes}
          placeholder="Préférences, allergies, remarques… (visibles par vous seulement)"
        />
      </div>
      <PendingButton pending={pending} pendingLabel="Enregistrement…">
        Enregistrer
      </PendingButton>
    </form>
  );
}
