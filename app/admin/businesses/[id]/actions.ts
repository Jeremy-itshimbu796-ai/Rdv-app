"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { creerClientAdminVerifie } from "@/lib/admin-auth";
import { type ActionResult, ACTION_OK, actionError } from "@/lib/action-result";

const BUCKET_IMAGES = "business-assets";

/**
 * Supprime un commerce et tout ce qui lui est lié, de façon atomique,
 * via la fonction SQL admin_supprimer_business (une seule transaction :
 * commerce, services, horaires, rendez-vous, rappels, paiements, compte).
 */
export async function supprimerBusiness(businessId: string): Promise<ActionResult> {
  const id = z.string().uuid().safeParse(businessId);
  if (!id.success) return actionError("Identifiant de commerce invalide.");

  let supabase;
  try {
    ({ supabase } = await creerClientAdminVerifie());
  } catch {
    return actionError("Accès refusé.");
  }

  // Les images Storage ne peuvent pas être supprimées en SQL : on les retire d'abord (sans bloquer).
  const { data: fichiers } = await supabase.storage.from(BUCKET_IMAGES).list(id.data);
  if (fichiers?.length) {
    await supabase.storage.from(BUCKET_IMAGES).remove(fichiers.map((fichier) => `${id.data}/${fichier.name}`));
  }

  const { error } = await supabase.rpc("admin_supprimer_business", { p_business_id: id.data });
  if (error) {
    console.error("Suppression du commerce impossible:", error.code);
    if (error.message.includes("BUSINESS_NOT_FOUND")) return actionError("Ce commerce n'existe plus.");
    return actionError("La suppression a échoué. Aucune donnée n'a été supprimée.");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/businesses");
  return ACTION_OK;
}

async function contexteAdmin(businessId: string) {
  const id = z.string().uuid().safeParse(businessId);
  if (!id.success) return null;
  try {
    const { supabase } = await creerClientAdminVerifie();
    return { supabase, id: id.data };
  } catch {
    return null;
  }
}

function revaliderBusiness(id: string, slug?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/businesses");
  revalidatePath(`/admin/businesses/${id}`);
  if (slug) revalidatePath(`/${slug}`);
}

/** Suspend un commerce : sa page publique devient indisponible immédiatement. */
export async function suspendreBusiness(businessId: string): Promise<ActionResult> {
  const ctx = await contexteAdmin(businessId);
  if (!ctx) return actionError("Accès refusé.");

  const { data, error } = await ctx.supabase
    .from("businesses")
    .update({ plan: "suspended" })
    .eq("id", ctx.id)
    .select("slug")
    .maybeSingle();
  if (error || !data) return actionError("Impossible de suspendre ce commerce.");

  revaliderBusiness(ctx.id, data.slug);
  return ACTION_OK;
}

/**
 * Réactive un commerce suspendu : "active" s'il a un abonnement payé en cours,
 * sinon retour en essai (prolonger l'essai si la date est dépassée).
 */
export async function reactiverBusiness(businessId: string): Promise<ActionResult> {
  const ctx = await contexteAdmin(businessId);
  if (!ctx) return actionError("Accès refusé.");

  const { count, error: erreurPaiement } = await ctx.supabase
    .from("subscription_payments")
    .select("id", { count: "exact", head: true })
    .eq("business_id", ctx.id)
    .eq("statut", "successful")
    .gt("periode_fin", new Date().toISOString());
  if (erreurPaiement) return actionError("Impossible de vérifier l'abonnement de ce commerce.");

  const { data, error } = await ctx.supabase
    .from("businesses")
    .update({ plan: (count ?? 0) > 0 ? "active" : "trial" })
    .eq("id", ctx.id)
    .select("slug")
    .maybeSingle();
  if (error || !data) return actionError("Impossible de réactiver ce commerce.");

  revaliderBusiness(ctx.id, data.slug);
  return ACTION_OK;
}

const joursEssaiSchema = z.coerce.number().int().min(1).max(90);

/** Prolonge (ou relance) l'essai gratuit d'un commerce non abonné. */
export async function prolongerEssai(businessId: string, jours: number): Promise<ActionResult> {
  const ctx = await contexteAdmin(businessId);
  if (!ctx) return actionError("Accès refusé.");

  const duree = joursEssaiSchema.safeParse(jours);
  if (!duree.success) return actionError("La durée doit être comprise entre 1 et 90 jours.");

  const { data: business, error: erreurLecture } = await ctx.supabase
    .from("businesses")
    .select("plan, trial_ends_at")
    .eq("id", ctx.id)
    .maybeSingle();
  if (erreurLecture || !business) return actionError("Ce commerce est introuvable.");
  if (business.plan === "active") return actionError("Ce commerce a déjà un abonnement actif.");

  const base = Math.max(Date.now(), business.trial_ends_at ? new Date(business.trial_ends_at).getTime() : 0);
  const { data, error } = await ctx.supabase
    .from("businesses")
    .update({ plan: "trial", trial_ends_at: new Date(base + duree.data * 86_400_000).toISOString() })
    .eq("id", ctx.id)
    .select("slug")
    .maybeSingle();
  if (error || !data) return actionError("Impossible de prolonger l'essai.");

  revaliderBusiness(ctx.id, data.slug);
  return ACTION_OK;
}
