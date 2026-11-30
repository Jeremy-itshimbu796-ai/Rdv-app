"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { type ActionResult, actionError } from "@/lib/action-result";
import { PLANS, estPlanId, facturationChariow, produitChariow } from "@/lib/plans";

/** Journalise la réponse Chariow côté serveur, sans l'afficher à l'utilisateur. */
function journaliserErreurChariow(statut: number, payload: unknown) {
  const reponse = (payload ?? {}) as { message?: unknown; errors?: unknown };
  console.error(
    "Checkout Chariow refusé:",
    statut,
    typeof reponse.message === "string" ? reponse.message : "",
    reponse.errors ?? "",
  );
}

export async function commencerPaiement(planId: unknown): Promise<ActionResult> {
  if (!estPlanId(planId)) return actionError("Formule d'abonnement invalide.");
  const plan = PLANS[planId];

  const cleChariow = process.env.CHARIOW_API_KEY;
  const produit = produitChariow(planId);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!cleChariow || !produit || !appUrl) {
    return actionError("Le paiement n'est pas encore disponible pour cette formule.");
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/connexion");

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .select("id, nom, telephone, plan")
    .eq("owner_id", user.id)
    .maybeSingle();
  if (businessError || !business) return actionError("Votre espace professionnel est introuvable.");
  if (business.plan === "suspended") {
    return actionError("Votre espace est suspendu. Contactez le support TonApp pour le réactiver.");
  }

  // Les paiements ne sont écrits que par le serveur (service_role) : le navigateur
  // n'a plus le droit d'insérer dans subscription_payments (cf. migration lot 1).
  // L'identité et le commerce ont été vérifiés ci-dessus avec la session de l'utilisateur.
  const admin = createAdminClient();

  const reference = `tonapp_${business.id}_${randomUUID()}`;
  const { error: paymentError } = await admin.from("subscription_payments").insert({
    business_id: business.id,
    reference_interne: reference,
    fournisseur: "chariow",
    // Montant réellement facturé par Chariow (ex. 23 000 CDF) : le webhook le compare à la vente.
    montant: facturationChariow(plan.id).montant,
    devise: facturationChariow(plan.id).devise,
    plan_id: plan.id,
  });
  if (paymentError) {
    console.error("Création du paiement impossible:", paymentError.code);
    return actionError("Impossible de préparer le paiement. Veuillez réessayer.");
  }

  let response: Response;
  try {
    response = await fetch("https://api.chariow.com/v1/checkout", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cleChariow}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        product_id: produit,
        email: user.email,
        first_name: business.nom.slice(0, 50),
        last_name: "TonApp",
        phone: { number: business.telephone.replace(/\D/g, ""), country_code: "CD" },
        redirect_url: `${appUrl.replace(/\/$/, "")}/dashboard/abonnement?paiement=retour`,
        custom_metadata: { reference_interne: reference, business_id: business.id, plan_id: plan.id },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    await admin
      .from("subscription_payments")
      .update({ statut: "failed", updated_at: new Date().toISOString() })
      .eq("reference_interne", reference);
    return actionError("Le service de paiement ne répond pas. Réessayez dans quelques minutes.");
  }

  const payload = await response.json().catch(() => null);
  const checkout = payload?.data;
  if (!response.ok || checkout?.step !== "payment" || !checkout.payment?.checkout_url || !checkout.purchase?.id) {
    await admin
      .from("subscription_payments")
      .update({ statut: "failed", updated_at: new Date().toISOString() })
      .eq("reference_interne", reference);
    journaliserErreurChariow(response.status, payload);
    if (checkout?.step === "already_purchased") {
      return actionError("Ce produit est déjà associé à votre compte Chariow. Contactez le support TonApp.");
    }
    return actionError("Le paiement n'a pas pu être lancé. Veuillez réessayer.");
  }

  const { error: updateError } = await admin
    .from("subscription_payments")
    .update({
      fournisseur_sale_id: checkout.purchase.id,
      fournisseur_payment_id: checkout.payment.transaction_id,
      updated_at: new Date().toISOString(),
    })
    .eq("reference_interne", reference)
    .eq("business_id", business.id);
  if (updateError) return actionError("Impossible de finaliser la préparation du paiement.");

  redirect(checkout.payment.checkout_url);
}
