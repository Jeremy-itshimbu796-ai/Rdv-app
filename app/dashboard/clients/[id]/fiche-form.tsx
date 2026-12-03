"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import { modifierClient } from "../actions";
import { useT } from "@/components/i18n/LangueProvider";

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
  const t = useT();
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
      showToast("success", t("clients.fiche.enregistree"));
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
          {t("clients.fiche.nom")}
        </label>
        <input id="client-nom" name="nom" className="form-input" defaultValue={nom} required maxLength={120} />
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="client-tel">
          {t("clients.fiche.numeroWhatsapp")}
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
          {t("clients.fiche.notes")}
        </label>
        <textarea
          id="client-notes"
          name="notes"
          rows={4}
          maxLength={2000}
          className="form-input form-textarea"
          defaultValue={notes}
          placeholder={t("clients.fiche.notesPlaceholder")}
        />
      </div>
      <PendingButton pending={pending} pendingLabel={t("clients.fiche.enregistrement")}>
        {t("clients.fiche.enregistrer")}
      </PendingButton>
    </form>
  );
}
