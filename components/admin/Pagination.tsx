import Link from "next/link";

/** Pagination par liens (fonctionne sans JavaScript), conserve les autres filtres de l'URL. */
export function Pagination({
  page,
  total,
  taille,
  chemin,
  params,
}: {
  page: number;
  total: number;
  taille: number;
  chemin: string;
  params: Record<string, string>;
}) {
  const nbPages = Math.max(1, Math.ceil(total / taille));
  if (nbPages <= 1) return null;

  const lien = (cible: number) => {
    const recherche = new URLSearchParams({ ...params, page: String(cible) });
    for (const [cle, valeur] of Array.from(recherche.entries())) {
      if (!valeur) recherche.delete(cle);
    }
    return `${chemin}?${recherche.toString()}`;
  };

  return (
    <nav className="dash-pagination" aria-label="Pagination">
      {page > 1 ? (
        <Link href={lien(page - 1)} className="dash-btn dash-btn-secondary" rel="prev">
          ← Précédent
        </Link>
      ) : (
        <span className="dash-btn dash-btn-secondary" aria-disabled="true">
          ← Précédent
        </span>
      )}
      <span className="dash-pagination-info" aria-live="polite">
        Page {Math.min(page, nbPages)} sur {nbPages} · {total} résultat{total > 1 ? "s" : ""}
      </span>
      {page < nbPages ? (
        <Link href={lien(page + 1)} className="dash-btn dash-btn-secondary" rel="next">
          Suivant →
        </Link>
      ) : (
        <span className="dash-btn dash-btn-secondary" aria-disabled="true">
          Suivant →
        </span>
      )}
    </nav>
  );
}
