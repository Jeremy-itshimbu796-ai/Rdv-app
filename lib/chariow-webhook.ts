import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** Taille maximale acceptée pour le corps d'un webhook (protection mémoire). */
export const TAILLE_MAX_WEBHOOK = 64 * 1024;

export const EVENEMENTS_GERES = ["successful.sale", "failed.sale", "refunded.sale"] as const;

/** Vérifie la signature HMAC-SHA256 « sha256=<hex> » du corps brut, en temps constant. */
export function signatureValide(corps: string, signature: string | null, secret: string): boolean {
  if (!signature?.startsWith("sha256=")) return false;
  const attendue = Buffer.from(`sha256=${createHmac("sha256", secret).update(corps).digest("hex")}`);
  const recue = Buffer.from(signature);
  return recue.length === attendue.length && timingSafeEqual(recue, attendue);
}

const identifiant = z.string().trim().min(1).max(200);

export const pulseSchema = z
  .object({
    event: z.string().max(100),
    sale: z
      .object({
        id: identifiant,
        custom_metadata: z
          .object({
            reference_interne: identifiant.optional(),
            business_id: z.string().optional(),
            plan_id: z.string().optional(),
          })
          .passthrough()
          .nullish(),
      })
      .passthrough()
      .nullish(),
  })
  .passthrough();

export type Pulse = z.infer<typeof pulseSchema>;

const montantSchema = z
  .object({
    value: z.coerce.number().nonnegative(),
    currency: z.string().max(10),
  })
  .partial()
  .nullish();

/** Réponse de GET /v1/sales/{id} (champ data), relue pour confirmer la vente. */
export const venteSchema = z
  .object({
    id: identifiant,
    status: z.string(),
    amount: montantSchema,
    product: z.object({ id: z.string() }).partial().nullish(),
    payment: z
      .object({
        transaction_id: z.string().nullish(),
        gateway: z.string().nullish(),
        method: z.object({ name: z.string().nullish(), type: z.string().nullish() }).partial().nullish(),
        amount: montantSchema,
      })
      .partial()
      .nullish(),
  })
  .passthrough();

export type Vente = z.infer<typeof venteSchema>;

/**
 * Contrôle qu'une vente Chariow correspond bien au paiement attendu :
 * vente terminée, bon produit, bon montant, bonne devise.
 */
export function venteConforme(
  vente: Vente,
  attendu: { saleId: string; produitId: string; montant: number; devise: string },
): boolean {
  return (
    vente.id === attendu.saleId &&
    vente.status === "completed" &&
    vente.product?.id === attendu.produitId &&
    Number(vente.amount?.value) === attendu.montant &&
    vente.amount?.currency === attendu.devise
  );
}
