import "server-only";

/**
 * Formules d'abonnement : source unique utilisée par la page Abonnement,
 * la création du paiement et le webhook Chariow.
 *
 * - `prix` / `devise` : prix affiché aux commerçants (équivalent en dollars).
 * - `facturationChariow()` : montant réellement encaissé par Chariow. Il doit être
 *   EXACTEMENT le prix du produit Chariow, sinon le webhook refuse la vente.
 *   Par défaut 23 000 CDF (Essentiel) et 46 000 CDF (Pro), modifiables sans toucher
 *   au code via CHARIOW_MONTANT_BASIQUE, CHARIOW_MONTANT_PRO et CHARIOW_DEVISE.
 */
export type PlanId = "basique" | "pro";
export type DeviseChariow = "USD" | "CDF";

export type Plan = {
  id: PlanId;
  nom: string;
  prix: number;
  devise: "USD";
  /** Rappels WhatsApp 24 h et 1 h avant automatiques. */
  rappelsAutomatiques: boolean;
};

export const PLANS: Record<PlanId, Plan> = {
  basique: { id: "basique", nom: "Essentiel", prix: 10, devise: "USD", rappelsAutomatiques: false },
  pro: { id: "pro", nom: "Pro", prix: 20, devise: "USD", rappelsAutomatiques: true },
};

const MONTANTS_CHARIOW_PAR_DEFAUT: Record<PlanId, number> = { basique: 23_000, pro: 46_000 };

export function estPlanId(valeur: unknown): valeur is PlanId {
  return valeur === "basique" || valeur === "pro";
}

/** Identifiant du produit Chariow de la formule (variables d'environnement serveur). */
export function produitChariow(planId: PlanId): string | undefined {
  if (planId === "basique") return process.env.CHARIOW_PRODUCT_ID_BASIQUE;
  // CHARIOW_PRODUCT_ID : ancien nom, conservé pour la formule Pro.
  return process.env.CHARIOW_PRODUCT_ID_PRO ?? process.env.CHARIOW_PRODUCT_ID;
}

/** Montant et devise réellement facturés par Chariow pour une formule. */
export function facturationChariow(planId: PlanId): { montant: number; devise: DeviseChariow } {
  const devise: DeviseChariow = process.env.CHARIOW_DEVISE === "USD" ? "USD" : "CDF";
  const variable = planId === "basique" ? process.env.CHARIOW_MONTANT_BASIQUE : process.env.CHARIOW_MONTANT_PRO;
  const montant = Number(variable);
  return {
    montant: Number.isFinite(montant) && montant > 0 ? montant : MONTANTS_CHARIOW_PAR_DEFAUT[planId],
    devise,
  };
}
