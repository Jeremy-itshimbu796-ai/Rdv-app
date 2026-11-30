import Link from "next/link";
import { creerClientAdminVerifie } from "@/lib/admin-auth";
import {
  TAILLE_PAGE_ADMIN,
  formaterDate,
  libelleFormule,
  libelleStatutBusiness,
  lirePage,
  lireParam,
  tonaliteStatutBusiness,
} from "@/lib/format";
import {
  FILTRES_FORMULE,
  FILTRES_STATUT,
  listerBusinesses,
  lireFiltreFormule,
  lireFiltreStatut,
} from "@/lib/admin-queries";
import { Badge } from "@/components/Badge";
import { Pagination } from "@/components/admin/Pagination";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function AdminBusinessesPage({ searchParams }: { searchParams: SearchParams }) {
  const { supabase } = await creerClientAdminVerifie();

  const recherche = lireParam(searchParams.q);
  const statut = lireFiltreStatut(lireParam(searchParams.statut));
  const formule = lireFiltreFormule(lireParam(searchParams.formule));
  const page = lirePage(searchParams.page);

  const { lignes, total, erreur } = await listerBusinesses(supabase, { recherche, statut, formule, page });
  const filtres = { q: recherche, statut, formule };
  const exportParams = new URLSearchParams({ type: "commerces", ...filtres });
  const filtreActif = Boolean(recherche || statut || formule);

  return (
    <div>
      <div className="dash-page-header">
        <h1>Commerces</h1>
        <div className="dash-page-actions">
          <a href={`/admin/export?${exportParams.toString()}`} className="dash-btn dash-btn-secondary" download>
            Exporter en CSV
          </a>
          <Link href="/admin/businesses/nouveau" className="dash-btn dash-btn-primary">
            + Ajouter un commerce
          </Link>
        </div>
      </div>

      <form className="dash-filters" role="search" action="/admin/businesses">
        <label className="dash-filter-field dash-filter-search">
          <span className="sr-only">Rechercher</span>
          <input type="search" name="q" defaultValue={recherche} placeholder="Nom, lien ou téléphone" maxLength={80} />
        </label>
        <label className="dash-filter-field">
          <span className="sr-only">Statut</span>
          <select name="statut" defaultValue={statut}>
            {FILTRES_STATUT.map((f) => (
              <option key={f.valeur} value={f.valeur}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        <label className="dash-filter-field">
          <span className="sr-only">Formule</span>
          <select name="formule" defaultValue={formule}>
            {FILTRES_FORMULE.map((f) => (
              <option key={f.valeur} value={f.valeur}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="dash-btn dash-btn-primary">
          Filtrer
        </button>
        {filtreActif && (
          <Link href="/admin/businesses" className="dash-btn dash-btn-secondary">
            Réinitialiser
          </Link>
        )}
      </form>

      {erreur ? (
        <div className="dash-empty" role="alert">
          Impossible de charger les commerces. Réessayez dans un instant.
        </div>
      ) : !lignes.length ? (
        <div className="dash-empty">
          {filtreActif ? "Aucun commerce ne correspond à ces critères." : "Aucun commerce inscrit."}
        </div>
      ) : (
        <>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th scope="col">Nom</th>
                  <th scope="col">Lien public</th>
                  <th scope="col">Téléphone</th>
                  <th scope="col">Statut</th>
                  <th scope="col">Formule</th>
                  <th scope="col">Échéance</th>
                  <th scope="col">Inscrit le</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {lignes.map((b) => (
                  <tr key={b.id}>
                    <td data-label="Nom" className="dash-cell-strong">
                      {b.nom}
                    </td>
                    <td data-label="Lien public" className="mono">
                      <a href={`/${b.slug}`} target="_blank" rel="noopener noreferrer">
                        /{b.slug}
                      </a>
                    </td>
                    <td data-label="Téléphone" className="mono">
                      {b.telephone}
                    </td>
                    <td data-label="Statut">
                      <Badge tonalite={tonaliteStatutBusiness(b.plan, b.trial_ends_at)}>
                        {libelleStatutBusiness(b.plan, b.trial_ends_at)}
                      </Badge>
                    </td>
                    <td data-label="Formule">{libelleFormule(b.formule)}</td>
                    <td data-label="Échéance">
                      {formaterDate(b.plan === "active" ? b.fin_abonnement : b.trial_ends_at)}
                    </td>
                    <td data-label="Inscrit le">{formaterDate(b.created_at)}</td>
                    <td data-label="">
                      <Link href={`/admin/businesses/${b.id}`} className="dash-link">
                        Voir le détail →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            total={total}
            taille={TAILLE_PAGE_ADMIN}
            chemin="/admin/businesses"
            params={filtres}
          />
        </>
      )}
    </div>
  );
}
