import "server-only";

import type { createAdminClient } from "@/lib/supabase-admin";
import { intervallePage, nettoyerRecherche } from "@/lib/format";

type ClientAdmin = ReturnType<typeof createAdminClient>;

export type FiltreStatut = "" | "trial" | "expire" | "active" | "suspended";
export type FiltreFormule = "" | "basique" | "pro";

export const FILTRES_STATUT: { valeur: FiltreStatut; label: string }[] = [
  { valeur: "", label: "Tous les statuts" },
  { valeur: "trial", label: "Essai en cours" },
  { valeur: "expire", label: "Essai expiré" },
  { valeur: "active", label: "Actif" },
  { valeur: "suspended", label: "Suspendu" },
];

export const FILTRES_FORMULE: { valeur: FiltreFormule; label: string }[] = [
  { valeur: "", label: "Toutes les formules" },
  { valeur: "basique", label: "Essentiel" },
  { valeur: "pro", label: "Pro" },
];

export function lireFiltreStatut(valeur: string): FiltreStatut {
  return FILTRES_STATUT.some((f) => f.valeur === valeur) ? (valeur as FiltreStatut) : "";
}

export function lireFiltreFormule(valeur: string): FiltreFormule {
  return FILTRES_FORMULE.some((f) => f.valeur === valeur) ? (valeur as FiltreFormule) : "";
}

export type LigneBusiness = {
  id: string;
  nom: string;
  slug: string;
  telephone: string;
  plan: string;
  trial_ends_at: string | null;
  created_at: string;
  formule: string | null;
  fin_abonnement: string | null;
};

/**
 * Liste filtrée des commerces. `page = null` renvoie tout (export CSV, plafonné à `limite`).
 */
export async function listerBusinesses(
  supabase: ClientAdmin,
  options: { recherche: string; statut: FiltreStatut; formule: FiltreFormule; page: number | null; limite?: number },
): Promise<{ lignes: LigneBusiness[]; total: number; erreur: boolean }> {
  const maintenant = new Date().toISOString();

  let idsFormule: string[] | null = null;
  if (options.formule) {
    const { data, error } = await supabase
      .from("subscription_payments")
      .select("business_id")
      .eq("statut", "successful")
      .eq("plan_id", options.formule)
      .gt("periode_fin", maintenant);
    if (error) return { lignes: [], total: 0, erreur: true };
    idsFormule = Array.from(new Set((data ?? []).map((p) => p.business_id as string)));
    if (idsFormule.length === 0) return { lignes: [], total: 0, erreur: false };
  }

  let requete = supabase
    .from("businesses")
    .select("id, nom, slug, telephone, plan, trial_ends_at, created_at", { count: "exact" })
    .order("created_at", { ascending: false });

  const recherche = nettoyerRecherche(options.recherche);
  if (recherche) {
    requete = requete.or(`nom.ilike.*${recherche}*,slug.ilike.*${recherche}*,telephone.ilike.*${recherche}*`);
  }

  if (options.statut === "trial") requete = requete.eq("plan", "trial").gt("trial_ends_at", maintenant);
  else if (options.statut === "expire") requete = requete.eq("plan", "trial").lte("trial_ends_at", maintenant);
  else if (options.statut) requete = requete.eq("plan", options.statut);

  if (idsFormule) requete = requete.in("id", idsFormule);

  if (options.page !== null) {
    const [debut, fin] = intervallePage(options.page);
    requete = requete.range(debut, fin);
  } else {
    requete = requete.limit(options.limite ?? 5000);
  }

  const { data: businesses, count, error } = await requete;
  if (error) return { lignes: [], total: 0, erreur: true };

  const ids = (businesses ?? []).map((b) => b.id as string);
  const formules = new Map<string, { plan_id: string | null; periode_fin: string | null }>();
  if (ids.length) {
    const { data: paiements } = await supabase
      .from("subscription_payments")
      .select("business_id, plan_id, periode_fin")
      .in("business_id", ids)
      .eq("statut", "successful")
      .gt("periode_fin", maintenant)
      .order("periode_fin", { ascending: false });
    for (const p of paiements ?? []) {
      if (!formules.has(p.business_id)) formules.set(p.business_id, { plan_id: p.plan_id, periode_fin: p.periode_fin });
    }
  }

  return {
    lignes: (businesses ?? []).map((b) => ({
      id: b.id,
      nom: b.nom,
      slug: b.slug,
      telephone: b.telephone,
      plan: b.plan,
      trial_ends_at: b.trial_ends_at,
      created_at: b.created_at,
      formule: formules.get(b.id)?.plan_id ?? null,
      fin_abonnement: formules.get(b.id)?.periode_fin ?? null,
    })),
    total: count ?? 0,
    erreur: false,
  };
}

export type FiltrePaiement = "" | "pending" | "successful" | "failed" | "cancelled" | "refunded";

export const FILTRES_PAIEMENT: { valeur: FiltrePaiement; label: string }[] = [
  { valeur: "", label: "Tous les statuts" },
  { valeur: "successful", label: "Réussis" },
  { valeur: "pending", label: "En attente" },
  { valeur: "failed", label: "Échoués" },
  { valeur: "cancelled", label: "Annulés" },
  { valeur: "refunded", label: "Remboursés" },
];

export function lireFiltrePaiement(valeur: string): FiltrePaiement {
  return FILTRES_PAIEMENT.some((f) => f.valeur === valeur) ? (valeur as FiltrePaiement) : "";
}

export type LignePaiement = {
  id: string;
  created_at: string;
  business_id: string;
  business_nom: string | null;
  plan_id: string | null;
  montant: number;
  devise: string;
  statut: string;
  methode_paiement: string | null;
  periode_fin: string | null;
};

export async function listerPaiements(
  supabase: ClientAdmin,
  options: { statut: FiltrePaiement; page: number | null; limite?: number },
): Promise<{ lignes: LignePaiement[]; total: number; erreur: boolean }> {
  let requete = supabase
    .from("subscription_payments")
    .select(
      "id, created_at, business_id, plan_id, montant, devise, statut, methode_paiement, periode_fin, businesses(nom)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false });

  if (options.statut) requete = requete.eq("statut", options.statut);

  if (options.page !== null) {
    const [debut, fin] = intervallePage(options.page);
    requete = requete.range(debut, fin);
  } else {
    requete = requete.limit(options.limite ?? 5000);
  }

  const { data, count, error } = await requete;
  if (error) return { lignes: [], total: 0, erreur: true };

  return {
    lignes: (data ?? []).map((p) => {
      // La jointure businesses(nom) est un objet (relation N→1), parfois typé comme tableau.
      const relation = p.businesses as { nom: string } | { nom: string }[] | null;
      const nom = Array.isArray(relation) ? relation[0]?.nom : relation?.nom;
      return {
        id: p.id,
        created_at: p.created_at,
        business_id: p.business_id,
        business_nom: nom ?? null,
        plan_id: p.plan_id,
        montant: Number(p.montant),
        devise: p.devise,
        statut: p.statut,
        methode_paiement: p.methode_paiement,
        periode_fin: p.periode_fin,
      };
    }),
    total: count ?? 0,
    erreur: false,
  };
}

/**
 * Lève une erreur si l'une des requêtes a échoué (clé service_role invalide, panne…),
 * pour afficher app/admin/error.tsx au lieu de compteurs à 0 trompeurs.
 */
export function exigerSansErreur(resultats: readonly { error: unknown }[]): void {
  const echec = resultats.find((r) => r.error);
  if (echec) {
    const erreur = echec.error as { code?: string; message?: string };
    console.error("Requête admin en échec:", erreur.code ?? erreur.message);
    throw new Error("ADMIN_DONNEES_INDISPONIBLES");
  }
}
