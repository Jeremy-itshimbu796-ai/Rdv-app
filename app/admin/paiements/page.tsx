import Link from "next/link";
import { creerClientAdminVerifie } from "@/lib/admin-auth";
import {
  LIBELLES_STATUT_PAIEMENT,
  TAILLE_PAGE_ADMIN,
  formaterDate,
  formaterMontant,
  libelleFormule,
  lirePage,
  lireParam,
  tonaliteStatutPaiement,
} from "@/lib/format";
import { FILTRES_PAIEMENT, listerPaiements, lireFiltrePaiement } from "@/lib/admin-queries";
import { Badge } from "@/components/Badge";
import { Pagination } from "@/components/admin/Pagination";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function AdminPaiementsPage({ searchParams }: { searchParams: SearchParams }) {
  const { supabase } = await creerClientAdminVerifie();

  const statut = lireFiltrePaiement(lireParam(searchParams.statut));
  const page = lirePage(searchParams.page);
  const { lignes, total, erreur } = await listerPaiements(supabase, { statut, page });
  const exportParams = new URLSearchParams({ type: "paiements", statut });

  return (
    <div>
      <div className="dash-page-header">
        <h1>Paiements</h1>
        <div className="dash-page-actions">
          <a href={`/admin/export?${exportParams.toString()}`} className="dash-btn dash-btn-secondary" download>
            Exporter en CSV
          </a>
        </div>
      </div>

      <nav className="dash-filters" aria-label="Filtrer par statut">
        {FILTRES_PAIEMENT.map((f) => (
          <Link
            key={f.valeur}
            href={f.valeur ? `/admin/paiements?statut=${f.valeur}` : "/admin/paiements"}
            className={`dash-chip ${statut === f.valeur ? "dash-chip-active" : ""}`}
            aria-current={statut === f.valeur ? "page" : undefined}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {erreur ? (
        <div className="dash-empty" role="alert">
          Impossible de charger les paiements. Réessayez dans un instant.
        </div>
      ) : !lignes.length ? (
        <div className="dash-empty">Aucun paiement {statut ? "avec ce statut" : "enregistré"}.</div>
      ) : (
        <>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Commerce</th>
                  <th scope="col">Formule</th>
                  <th scope="col">Montant</th>
                  <th scope="col">Méthode</th>
                  <th scope="col">Statut</th>
                  <th scope="col">Fin de période</th>
                </tr>
              </thead>
              <tbody>
                {lignes.map((p) => (
                  <tr key={p.id}>
                    <td data-label="Date">{formaterDate(p.created_at)}</td>
                    <td data-label="Commerce">
                      {p.business_nom ? (
                        <Link href={`/admin/businesses/${p.business_id}`} className="dash-strong-link">
                          {p.business_nom}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td data-label="Formule">{libelleFormule(p.plan_id)}</td>
                    <td data-label="Montant" className="mono">
                      {formaterMontant(p.montant, p.devise)}
                    </td>
                    <td data-label="Méthode">{p.methode_paiement ?? "—"}</td>
                    <td data-label="Statut">
                      <Badge tonalite={tonaliteStatutPaiement(p.statut)}>
                        {LIBELLES_STATUT_PAIEMENT[p.statut] ?? p.statut}
                      </Badge>
                    </td>
                    <td data-label="Fin de période">{formaterDate(p.periode_fin)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            total={total}
            taille={TAILLE_PAGE_ADMIN}
            chemin="/admin/paiements"
            params={{ statut }}
          />
        </>
      )}
    </div>
  );
}
