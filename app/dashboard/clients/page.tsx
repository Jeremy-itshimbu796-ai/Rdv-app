import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { FUSEAU_PAR_DEFAUT, formaterDate, intervallePage, lirePage, lireParam, nettoyerRecherche } from "@/lib/format";
import { Pagination } from "@/components/Pagination";

const TAILLE_PAGE = 30;

type SearchParams = Record<string, string | string[] | undefined>;

type Statistiques = { total: number; absences: number; dernier: string | null; prochain: string | null };

export default async function ClientsPage({ searchParams }: { searchParams: SearchParams }) {
  const business = await exigerBusiness();
  const fuseau = business.fuseau_horaire || FUSEAU_PAR_DEFAUT;
  const recherche = nettoyerRecherche(lireParam(searchParams.q));
  const page = lirePage(searchParams.page);
  const supabase = createClient();

  let requete = supabase
    .from("clients")
    .select("id, nom, telephone, created_at", { count: "exact" })
    .eq("business_id", business.id)
    .order("nom");
  if (recherche) {
    requete = requete.or(`nom.ilike.*${recherche}*,telephone.ilike.*${recherche.replace(/\s/g, "")}*`);
  }
  const [debut, fin] = intervallePage(page, TAILLE_PAGE);
  const { data: clients, count, error } = await requete.range(debut, fin);
  if (error) throw new Error("CLIENTS_INDISPONIBLES");

  // Statistiques des clients de la page (une seule requête).
  const ids = (clients ?? []).map((c) => c.id as string);
  const stats = new Map<string, Statistiques>();
  if (ids.length) {
    const { data: rdvs } = await supabase
      .from("appointments")
      .select("client_id, date_heure, statut")
      .eq("business_id", business.id)
      .in("client_id", ids);
    const maintenant = Date.now();
    for (const r of rdvs ?? []) {
      const s = stats.get(r.client_id) ?? { total: 0, absences: 0, dernier: null, prochain: null };
      if (r.statut !== "annule") s.total++;
      if (r.statut === "no_show") s.absences++;
      const t = new Date(r.date_heure).getTime();
      if (t <= maintenant && r.statut === "termine" && (!s.dernier || r.date_heure > s.dernier))
        s.dernier = r.date_heure;
      if (t > maintenant && r.statut === "confirme" && (!s.prochain || r.date_heure < s.prochain))
        s.prochain = r.date_heure;
      stats.set(r.client_id, s);
    }
  }

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <h1>Clients</h1>
          <p className="dash-muted">
            {count ?? 0} client{(count ?? 0) > 1 ? "s" : ""}. Chaque réservation crée ou complète automatiquement une
            fiche.
          </p>
        </div>
        <Link href="/dashboard/agenda?nouveau=1" className="dash-btn">
          + Rendez-vous
        </Link>
      </div>

      <form className="dash-filters" role="search" action="/dashboard/clients">
        <label className="dash-filter-field dash-filter-search">
          <span className="sr-only">Rechercher un client</span>
          <input type="search" name="q" defaultValue={recherche} placeholder="Nom ou numéro WhatsApp" maxLength={80} />
        </label>
        <button type="submit" className="dash-btn dash-btn-primary">
          Rechercher
        </button>
        {recherche && (
          <Link href="/dashboard/clients" className="dash-btn dash-btn-secondary">
            Tout afficher
          </Link>
        )}
      </form>

      {!clients?.length ? (
        <div className="dash-empty">
          {recherche
            ? "Aucun client ne correspond à cette recherche."
            : "Pas encore de client. Ils apparaîtront ici dès la première réservation."}
        </div>
      ) : (
        <>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th scope="col">Client</th>
                  <th scope="col">WhatsApp</th>
                  <th scope="col">Rendez-vous</th>
                  <th scope="col">Absences</th>
                  <th scope="col">Dernière visite</th>
                  <th scope="col">Prochain</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => {
                  const s = stats.get(c.id) ?? { total: 0, absences: 0, dernier: null, prochain: null };
                  return (
                    <tr key={c.id}>
                      <td data-label="Client">
                        <Link href={`/dashboard/clients/${c.id}`} className="dash-strong-link">
                          {c.nom}
                        </Link>
                      </td>
                      <td data-label="WhatsApp" className="mono">
                        {c.telephone}
                      </td>
                      <td data-label="Rendez-vous">{s.total}</td>
                      <td data-label="Absences">
                        {s.absences > 0 ? <span className="client-absences">{s.absences}</span> : "0"}
                      </td>
                      <td data-label="Dernière visite">{formaterDate(s.dernier, fuseau)}</td>
                      <td data-label="Prochain">{formaterDate(s.prochain, fuseau)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            total={count ?? 0}
            taille={TAILLE_PAGE}
            chemin="/dashboard/clients"
            params={{ q: recherche }}
          />
        </>
      )}
    </div>
  );
}
