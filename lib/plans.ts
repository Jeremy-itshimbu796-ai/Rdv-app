import "server-only";

/**
 * Formules d'abonnement : source unique utilisée par la page Abonnement,
 * la création du paiement et le webhook Chariow.
 */
export type PlanId = "basique" | "pro";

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

export function estPlanId(valeur: unknown): valeur is PlanId {
  return valeur === "basique" || valeur === "pro";
}

/** Identifiant du produit Chariow de la formule (variables d'environnement serveur). */
export function produitChariow(planId: PlanId): string | undefined {
  if (planId === "basique") return process.env.CHARIOW_PRODUCT_ID_BASIQUE;
  // CHARIOW_PRODUCT_ID : ancien nom, conservé pour la formule Pro.
  return process.env.CHARIOW_PRODUCT_ID_PRO ?? process.env.CHARIOW_PRODUCT_ID;
}
