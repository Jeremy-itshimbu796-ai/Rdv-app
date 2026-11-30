"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import type { ActionResult } from "@/lib/action-result";
import { prolongerEssai, reactiverBusiness, suspendreBusiness } from "./actions";

type Confirmation = "suspendre" | "reactiver" | null;

export function BusinessActions({
  businessId,
  businessNom,
  plan,
}: {
  businessId: string;
  businessNom: string;
  plan: string;
}) {
  const [confirmation, setConfirmation] = useState<Confirmation>(null);
  const [jours, setJours] = useState(14);
  const [enCours, startTransition] = useTransition();
  const showToast = useToast();
  const router = useRouter();

  function executer(action: () => Promise<ActionResult>, succes: string) {
    startTransition(async () => {
      const resultat = await action();
      setConfirmation(null);
      if (!resultat.success) {
        showToast("error", resultat.error);
        return;
      }
      showToast("success", succes);
      router.refresh();
    });
  }

  return (
    <div className="dash-business-actions">
      {plan === "suspended" ? (
        <button
          type="button"
          className="dash-btn dash-btn-primary"
          onClick={() => setConfirmation("reactiver")}
          disabled={enCours}
        >
          Réactiver
        </button>
      ) : (
        <button
          type="button"
          className="dash-btn dash-btn-secondary"
          onClick={() => setConfirmation("suspendre")}
          disabled={enCours}
        >
          Suspendre
        </button>
      )}

      {confirmation && (
        <div className="dash-confirm-box" role="alertdialog" aria-labelledby="confirm-statut-titre">
          <p id="confirm-statut-titre">
            {confirmation === "suspendre" ? (
              <>
                Suspendre <strong>{businessNom}</strong> ? Sa page de réservation sera fermée immédiatement. Les données
                sont conservées.
              </>
            ) : (
              <>
                Réactiver <strong>{businessNom}</strong> ? Il repasse en abonnement actif s&apos;il a un paiement en
                cours, sinon en essai.
              </>
            )}
          </p>
          <div className="dash-confirm-actions">
            <button
              type="button"
              className={`dash-btn ${confirmation === "suspendre" ? "dash-btn-danger" : "dash-btn-primary"}`}
              disabled={enCours}
              onClick={() =>
                confirmation === "suspendre"
                  ? executer(() => suspendreBusiness(businessId), "Commerce suspendu.")
                  : executer(() => reactiverBusiness(businessId), "Commerce réactivé.")
              }
            >
              {enCours ? "En cours…" : "Confirmer"}
            </button>
            <button
              type="button"
              className="dash-btn dash-btn-secondary"
              onClick={() => setConfirmation(null)}
              disabled={enCours}
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {plan !== "active" && (
        <form
          className="dash-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            executer(
              () => prolongerEssai(businessId, jours),
              `Essai prolongé de ${jours} jour${jours > 1 ? "s" : ""}.`,
            );
          }}
        >
          <label htmlFor="jours-essai">Prolonger l&apos;essai de</label>
          <input
            id="jours-essai"
            type="number"
            min={1}
            max={90}
            value={jours}
            onChange={(e) => setJours(Number(e.target.value))}
          />
          <span>jours</span>
          <button type="submit" className="dash-btn dash-btn-secondary" disabled={enCours}>
            Prolonger
          </button>
        </form>
      )}
    </div>
  );
}
