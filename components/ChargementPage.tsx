import { obtenirTraducteur } from "@/lib/i18n/serveur";
/** Squelette affiché pendant le chargement d'une page (fichiers loading.tsx). */
export function ChargementPage({ lignes = 5, label }: { lignes?: number; label?: string }) {
  return (
    <div className="page-skeleton" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label ?? obtenirTraducteur()("commun.chargement")}</span>
      <span className="page-skeleton-titre" aria-hidden="true" />
      {Array.from({ length: lignes }).map((_, i) => (
        <span key={i} className="page-skeleton-ligne" aria-hidden="true" />
      ))}
    </div>
  );
}
