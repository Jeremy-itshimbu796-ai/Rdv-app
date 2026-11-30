/** Transforme un nom d'activité en lien public : « Salon Awa Coiffure » → « salon-awa-coiffure ». */
export function genererSlug(nom: string): string {
  return nom
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * N'accepte qu'un chemin interne (« /dashboard/... ») pour les redirections après connexion :
 * bloque les redirections ouvertes vers un autre site (« //evil.com », « /\evil.com », « https://... »).
 */
export function cheminInterne(valeur: string | null | undefined): string | null {
  if (!valeur) return null;
  if (!valeur.startsWith("/") || valeur.startsWith("//") || valeur.startsWith("/\\")) return null;
  if (/[\r\n]/.test(valeur)) return null;
  if (!/^\/(dashboard|admin)(\/|$|\?)/.test(valeur)) return null;
  return valeur.slice(0, 300);
}
