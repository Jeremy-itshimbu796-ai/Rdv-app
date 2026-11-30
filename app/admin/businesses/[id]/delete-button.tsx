"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { supprimerBusiness } from "./actions";

export default function DeleteButton({ businessId, businessNom }: { businessId: string; businessNom: string }) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const router = useRouter();

  const handleDelete = () => {
    startTransition(async () => {
      const result = await supprimerBusiness(businessId);
      if (!result.success) {
        setErreur(result.error);
        setConfirming(false);
      } else {
        router.push("/admin/businesses");
        router.refresh();
      }
    });
  };

  if (!confirming) {
    return (
      <button type="button" className="dash-btn dash-btn-danger" onClick={() => setConfirming(true)}>
        Supprimer
      </button>
    );
  }

  return (
    <div className="dash-confirm-box">
      <p>
        Supprimer <strong>{businessNom}</strong>, son compte de connexion et toutes ses données (rendez-vous, services,
        horaires, paiements) ? Cette action est irréversible.
      </p>
      {erreur && (
        <p className="dash-error" role="alert">
          {erreur}
        </p>
      )}
      <div className="dash-confirm-actions">
        <button type="button" className="dash-btn dash-btn-danger" onClick={handleDelete} disabled={isPending}>
          {isPending ? "Suppression…" : "Oui, supprimer"}
        </button>
        <button
          type="button"
          className="dash-btn dash-btn-secondary"
          onClick={() => setConfirming(false)}
          disabled={isPending}
        >
          Annuler
        </button>
      </div>
    </div>
  );
}
