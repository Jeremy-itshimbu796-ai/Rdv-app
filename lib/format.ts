// Libellés, formats de date et de montant, badges : partagés par le dashboard et l'admin.

export const TAILLE_PAGE_ADMIN = 20;
export const FUSEAU_PAR_DEFAUT = "Africa/Kinshasa";

export type StatutBusiness = "trial" | "active" | "suspended";
export type FormuleId = "basique" | "pro";

export const LIBELLES_STATUT_BUSINESS: Record<StatutBusiness, string> = {
  trial: "Essai",
  active: "Actif",
  suspended: "Suspendu",
};

export const LIBELLES_FORMULE: Record<FormuleId, string> = {
  basique: "Essentiel (10 $)",
  pro: "Pro (20 $)",
};

export const LIBELLES_STATUT_PAIEMENT: Record<string, string> = {
  pending: "En attente",
  successful: "Réussi",
  failed: "Échoué",
  cancelled: "Annulé",
  refunded: "Remboursé",
};

export const LIBELLES_STATUT_RDV: Record<string, string> = {
  confirme: "Confirmé",
  annule: "Annulé",
  termine: "Terminé",
  no_show: "Absent",
};

/** Classe de badge (système dash-badge-*) selon une tonalité. */
export type Tonalite = "succes" | "attente" | "danger";
export const CLASSE_TONALITE: Record<Tonalite, string> = {
  succes: "dash-badge-confirme",
  attente: "dash-badge-termine",
  danger: "dash-badge-annule",
};

export function tonaliteStatutBusiness(plan: string, trialEndsAt: string | null): Tonalite {
  if (plan === "active") return "succes";
  if (plan === "suspended") return "danger";
  if (trialEndsAt && new Date(trialEndsAt) < new Date()) return "danger";
  return "attente";
}

export function libelleStatutBusiness(plan: string, trialEndsAt: string | null): string {
  if (plan === "trial" && trialEndsAt && new Date(trialEndsAt) < new Date()) return "Essai expiré";
  return LIBELLES_STATUT_BUSINESS[plan as StatutBusiness] ?? plan;
}

export function tonaliteStatutPaiement(statut: string): Tonalite {
  if (statut === "successful") return "succes";
  if (statut === "failed" || statut === "cancelled" || statut === "refunded") return "danger";
  return "attente";
}

export function tonaliteStatutRdv(statut: string): Tonalite {
  if (statut === "confirme" || statut === "termine") return "succes";
  if (statut === "annule" || statut === "no_show") return "danger";
  return "attente";
}

export function libelleFormule(planId: string | null | undefined): string {
  if (!planId) return "—";
  return LIBELLES_FORMULE[planId as FormuleId] ?? planId;
}

// `locale` : locale Intl de la langue affichée (localeIntl(langue)), français par défaut.

export function formaterDate(iso: string | null | undefined, fuseau = FUSEAU_PAR_DEFAUT, locale = "fr-FR"): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(locale, { dateStyle: "short", timeZone: fuseau }).format(new Date(iso));
}

export function formaterDateHeure(
  iso: string | null | undefined,
  fuseau = FUSEAU_PAR_DEFAUT,
  locale = "fr-FR",
): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "short", timeZone: fuseau }).format(
    new Date(iso),
  );
}

export function formaterMontant(montant: number | string | null | undefined, devise = "USD", locale = "fr-FR"): string {
  const valeur = Number(montant ?? 0);
  try {
    // Montant rond : pas de « ,00 » (23 000 CDF plutôt que 23 000,00 CDF).
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: devise,
      ...(Number.isInteger(valeur) ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
    }).format(valeur);
  } catch {
    return `${valeur.toFixed(2)} ${devise}`;
  }
}

/** Numéro de page (≥ 1) lu depuis les searchParams. */
export function lirePage(valeur: string | string[] | undefined): number {
  const n = Number(Array.isArray(valeur) ? valeur[0] : valeur);
  return Number.isInteger(n) && n > 0 ? Math.min(n, 10_000) : 1;
}

export function lireParam(valeur: string | string[] | undefined): string {
  return (Array.isArray(valeur) ? valeur[0] : valeur)?.trim() ?? "";
}

/**
 * Nettoie un texte de recherche avant de l'injecter dans un filtre PostgREST `.or()`.
 * Les virgules, parenthèses et jokers casseraient la syntaxe du filtre.
 */
export function nettoyerRecherche(texte: string): string {
  return texte
    .replace(/[,()*%\\:"']/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

export function intervallePage(page: number, taille = TAILLE_PAGE_ADMIN): [number, number] {
  const debut = (page - 1) * taille;
  return [debut, debut + taille - 1];
}
