import Link from "next/link";
import { obtenirTraducteur } from "@/lib/i18n/serveur";
import { pluriel } from "@/lib/i18n/traduire";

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
  const t = obtenirTraducteur();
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
    <nav className="dash-pagination" aria-label={t("cadre.pagination.nom")}>
      {page > 1 ? (
        <Link href={lien(page - 1)} className="dash-btn dash-btn-secondary" rel="prev">
          {t("cadre.pagination.precedent")}
        </Link>
      ) : (
        <span className="dash-btn dash-btn-secondary" aria-disabled="true">
          {t("cadre.pagination.precedent")}
        </span>
      )}
      <span className="dash-pagination-info" aria-live="polite">
        {pluriel(t, "cadre.pagination.info", total, { page: Math.min(page, nbPages), pages: nbPages })}
      </span>
      {page < nbPages ? (
        <Link href={lien(page + 1)} className="dash-btn dash-btn-secondary" rel="next">
          {t("cadre.pagination.suivant")}
        </Link>
      ) : (
        <span className="dash-btn dash-btn-secondary" aria-disabled="true">
          {t("cadre.pagination.suivant")}
        </span>
      )}
    </nav>
  );
}
