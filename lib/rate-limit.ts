import "server-only";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase-admin";

/**
 * Limitation de débit.
 * - Principal : compteur partagé dans Postgres (RPC consommer_limite), commun à toutes
 *   les instances Vercel.
 * - Secours : compteur en mémoire si la RPC est indisponible (migration non appliquée,
 *   panne réseau). Moins fiable en serverless, mais évite de bloquer les utilisateurs.
 */

const memoire = new Map<string, number[]>();
let dernierNettoyage = Date.now();

function limiteMemoire(cle: string, max: number, fenetreMs: number): boolean {
  const maintenant = Date.now();
  if (maintenant - dernierNettoyage > 5 * 60_000) {
    dernierNettoyage = maintenant;
    for (const [k, horodatages] of Array.from(memoire.entries())) {
      if (horodatages.every((t) => maintenant - t > 60 * 60_000)) memoire.delete(k);
    }
  }
  const horodatages = (memoire.get(cle) ?? []).filter((t) => maintenant - t < fenetreMs);
  const atteinte = horodatages.length >= max;
  if (!atteinte) horodatages.push(maintenant);
  memoire.set(cle, horodatages);
  return atteinte;
}

/** Empreinte de la clé : on ne stocke jamais d'IP ni d'email en clair. */
function empreinte(cle: string): string {
  return createHash("sha256").update(cle).digest("hex");
}

/** Retourne true si la limite est atteinte (l'appel doit être refusé). */
export async function limiteAtteinte(cle: string, max: number, fenetreMs: number): Promise<boolean> {
  try {
    const { data, error } = await createAdminClient().rpc("consommer_limite", {
      p_cle: empreinte(cle),
      p_max: max,
      p_fenetre_secondes: Math.ceil(fenetreMs / 1000),
    });
    if (!error && typeof data === "boolean") return !data;
  } catch {
    // Repli sur la mémoire ci-dessous.
  }
  return limiteMemoire(cle, max, fenetreMs);
}

/** Adresse IP du client (en-têtes posés par Vercel), clé de limitation dans les Server Actions. */
export function ipClient(): string {
  const h = headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnu";
}
