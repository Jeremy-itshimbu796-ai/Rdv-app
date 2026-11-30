import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import type { Json } from "@/lib/database.types";
import { estPlanId, facturationChariow, produitChariow } from "@/lib/plans";
import {
  EVENEMENTS_GERES,
  TAILLE_MAX_WEBHOOK,
  pulseSchema,
  signatureValide,
  venteConforme,
  venteSchema,
} from "@/lib/chariow-webhook";

export const dynamic = "force-dynamic";

function reponse(corps: Record<string, unknown>, status = 200) {
  return NextResponse.json(corps, { status });
}

export async function POST(request: Request) {
  const secret = process.env.CHARIOW_WEBHOOK_SECRET;
  if (!secret) {
    console.error("Webhook Chariow : CHARIOW_WEBHOOK_SECRET manquant.");
    return reponse({ error: "Configuration incomplète" }, 500);
  }

  const longueur = Number(request.headers.get("content-length") ?? 0);
  if (longueur > TAILLE_MAX_WEBHOOK) return reponse({ error: "Corps trop volumineux" }, 413);

  const corps = await request.text();
  if (corps.length > TAILLE_MAX_WEBHOOK) return reponse({ error: "Corps trop volumineux" }, 413);

  // 1. Signature HMAC sur le corps brut, avant toute autre lecture.
  if (!signatureValide(corps, request.headers.get("x-chariow-signature"), secret)) {
    return reponse({ error: "Signature invalide" }, 401);
  }

  // 2. Validation du contenu.
  let brut: unknown;
  try {
    brut = JSON.parse(corps);
  } catch {
    return reponse({ error: "JSON invalide" }, 400);
  }
  const analyse = pulseSchema.safeParse(brut);
  if (!analyse.success) return reponse({ error: "Contenu invalide" }, 400);
  const pulse = analyse.data;

  const evenement = request.headers.get("x-pulse-event");
  const deliveryId = request.headers.get("x-pulse-delivery-id")?.trim().slice(0, 200) || null;
  if (!evenement || evenement !== pulse.event) return reponse({ error: "Événement invalide" }, 400);

  // Les « test pulses » de Chariow n'ont pas d'identifiant de livraison : accusé de réception sans effet.
  if (!deliveryId) return reponse({ received: true, test: true });
  if (!(EVENEMENTS_GERES as readonly string[]).includes(evenement)) return reponse({ received: true, ignored: true });

  const saleId = pulse.sale?.id;
  const reference = pulse.sale?.custom_metadata?.reference_interne;
  if (!saleId || !reference) return reponse({ received: true, ignored: true });

  const supabase = createAdminClient();

  // 3. Anti-rejeu : une livraison déjà traitée n'est jamais rejouée.
  const { data: dejaTraitee, error: erreurRejeu } = await supabase
    .from("webhook_deliveries")
    .select("delivery_id")
    .eq("delivery_id", deliveryId)
    .maybeSingle();
  if (erreurRejeu) return reponse({ error: "Erreur de base de données" }, 500);
  if (dejaTraitee) return reponse({ received: true, duplicate: true });

  // 4. Paiement correspondant, créé par notre serveur au lancement du checkout.
  const { data: paiement, error: erreurPaiement } = await supabase
    .from("subscription_payments")
    .select("id, business_id, plan_id, montant, devise, statut, fournisseur_sale_id")
    .eq("reference_interne", reference)
    .maybeSingle();
  if (erreurPaiement) return reponse({ error: "Erreur de base de données" }, 500);
  if (!paiement) {
    console.warn("Webhook Chariow : référence inconnue", reference);
    await marquerTraitee(supabase, deliveryId, evenement);
    return reponse({ received: true, ignored: true });
  }
  if (paiement.fournisseur_sale_id && paiement.fournisseur_sale_id !== saleId) {
    console.error("Webhook Chariow : vente incohérente pour", paiement.id);
    return reponse({ error: "Vente incohérente" }, 400);
  }

  const payload = pulse as unknown as Json;

  if (evenement === "failed.sale" || evenement === "refunded.sale") {
    // Un remboursement retire aussi l'accès : business_est_accessible ne compte que les paiements 'successful'.
    let requete = supabase
      .from("subscription_payments")
      .update({
        statut: evenement === "refunded.sale" ? "refunded" : "failed",
        fournisseur_sale_id: saleId,
        webhook_delivery_id: deliveryId,
        payload_fournisseur: payload,
        updated_at: new Date().toISOString(),
      })
      .eq("id", paiement.id);
    if (evenement === "failed.sale") requete = requete.neq("statut", "successful");
    const { error } = await requete;
    if (error) return reponse({ error: "Erreur de base de données" }, 500);

    await marquerTraitee(supabase, deliveryId, evenement);
    return reponse({ received: true });
  }

  // 5. successful.sale : on relit la vente chez Chariow avant d'activer quoi que ce soit.
  const planId = estPlanId(paiement.plan_id) ? paiement.plan_id : "pro"; // paiements antérieurs = Pro 20 $
  const apiKey = process.env.CHARIOW_API_KEY;
  const produitId = produitChariow(planId);
  if (!apiKey || !produitId) return reponse({ error: "Configuration incomplète" }, 500);

  let venteBrute: unknown;
  try {
    const verification = await fetch(`https://api.chariow.com/v1/sales/${encodeURIComponent(saleId)}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!verification.ok) return reponse({ error: "Vente introuvable chez Chariow" }, 502);
    venteBrute = (await verification.json())?.data;
  } catch {
    return reponse({ error: "Chariow indisponible" }, 502);
  }

  const vente = venteSchema.safeParse(venteBrute);
  if (
    !vente.success ||
    !venteConforme(vente.data, {
      saleId,
      produitId,
      montant: Number(paiement.montant ?? facturationChariow(planId).montant),
      devise: paiement.devise ?? facturationChariow(planId).devise,
    })
  ) {
    console.error("Webhook Chariow : vente non conforme pour", paiement.id);
    return reponse({ error: "Vente Chariow invalide" }, 400);
  }

  const v = vente.data;
  const { data: active, error } = await supabase.rpc("activer_abonnement", {
    p_reference_interne: reference,
    p_fournisseur_sale_id: saleId,
    p_fournisseur_payment_id: v.payment?.transaction_id ?? "",
    p_methode_paiement: v.payment?.method?.name ?? v.payment?.method?.type ?? "chariow",
    p_fournisseur_gateway: v.payment?.gateway ?? "chariow",
    p_montant_paye: v.payment?.amount?.value ?? v.amount?.value ?? facturationChariow(planId).montant,
    p_devise_payee: v.payment?.amount?.currency ?? v.amount?.currency ?? facturationChariow(planId).devise,
    p_webhook_delivery_id: deliveryId,
    p_payload_fournisseur: payload,
  });
  if (error) {
    console.error("Webhook Chariow : activation impossible", error.code);
    return reponse({ error: "Erreur de base de données" }, 500);
  }

  await marquerTraitee(supabase, deliveryId, evenement);
  return reponse({ received: true, activated: Boolean(active) });
}

async function marquerTraitee(supabase: ReturnType<typeof createAdminClient>, deliveryId: string, evenement: string) {
  const { error } = await supabase
    .from("webhook_deliveries")
    .upsert({ delivery_id: deliveryId, evenement }, { onConflict: "delivery_id", ignoreDuplicates: true });
  if (error) console.error("Webhook Chariow : livraison non enregistrée", error.code);
}
