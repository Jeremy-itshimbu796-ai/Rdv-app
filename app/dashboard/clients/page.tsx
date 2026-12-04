import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { FUSEAU_PAR_DEFAUT, formaterDate, intervallePage, lirePage, lireParam, nettoyerRecherche } from "@/lib/format";
import { Pagination } from "@/components/Pagination";
import { obtenirLangue, obtenirTraducteur } from "@/lib/i18n/serveur";
import { localeIntl } from "@/lib/i18n/config";
import { pluriel } from "@/lib/i18n/traduire";
import { etatFidelite } from "@/lib/fidelite";

const TAILLE_PAGE = 30;

type SearchParams = Record<string, string | string[] | undefined>;

type Statistiques = { total: number; venus: number; absences: number; dernier: string | null; prochain: string | null };

export default async function ClientsPage({ searchParams }: { searchParams: SearchParams }) {
  const langue = obtenirLangue();
  const t = obtenirTraducteur(langue);
  const locale = localeIntl(langue);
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
      const s = stats.get(r.client_id) ?? { total: 0, venus: 0, absences: 0, dernier: null, prochain: null };
      if (r.statut !== "annule") s.total++;
      if (r.statut === "no_show") s.absences++;
      if (r.statut === "termine") s.venus++;
      const t = new Date(r.date_heure).getTime();
      if (t <= maintenant && r.statut === "termine" && (!s.dernier || r.date_heure > s.dernier))
        s.dernier = r.date_heure;
      if (t > maintenant && r.statut === "confirme" && (!s.prochain || r.date_heure < s.prochain))
        s.prochain = r.date_heure;
      stats.set(r.client_id, s);
    }
  }

  // Récompenses de fidélité à offrir (lu à part : la liste reste affichée si la migration 202612080001 manque).
  const aOffrir = new Set<string>();
  if (business.fidelite_active && ids.length) {
    const { data: cartes } = await supabase.from("clients").select("id, recompenses_utilisees").in("id", ids);
    for (const c of cartes ?? []) {
      const venus = stats.get(c.id as string)?.venus ?? 0;
      const etat = etatFidelite(venus, business.fidelite_seuil ?? 10, Number(c.recompenses_utilisees ?? 0));
      if (etat.disponibles > 0) aOffrir.add(c.id as string);
    }
  }

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <h1>{t("clients.titre")}</h1>
          <p className="dash-muted">{pluriel(t, "clients.nombre", count ?? 0)}</p>
        </div>
        <div className="dash-detail-actions">
          <Link href="/dashboard/clients/relances" className="dash-btn dash-btn-secondary">
            {t("fidelite.relance.lien")}
          </Link>
          <Link href="/dashboard/agenda?nouveau=1" className="dash-btn">
            {t("clients.plusRdv")}
          </Link>
        </div>
      </div>

      <form className="dash-filters" role="search" action="/dashboard/clients">
        <label className="dash-filter-field dash-filter-search">
          <span className="sr-only">{t("clients.rechercher")}</span>
          <input
            type="search"
            name="q"
            defaultValue={recherche}
            placeholder={t("clients.rechercherPlaceholder")}
            maxLength={80}
          />
        </label>
        <button type="submit" className="dash-btn dash-btn-primary">
          {t("clients.boutonRechercher")}
        </button>
        {recherche && (
          <Link href="/dashboard/clients" className="dash-btn dash-btn-secondary">
            {t("clients.toutAfficher")}
          </Link>
        )}
      </form>

      {!clients?.length ? (
        <div className="dash-empty">{recherche ? t("clients.aucunResultat") : t("clients.aucun")}</div>
      ) : (
        <>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th scope="col">{t("clients.colClient")}</th>
                  <th scope="col">{t("clients.colWhatsapp")}</th>
                  <th scope="col">{t("clients.colRdv")}</th>
                  <th scope="col">{t("clients.colAbsences")}</th>
                  <th scope="col">{t("clients.colDerniere")}</th>
                  <th scope="col">{t("clients.colProchain")}</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => {
                  const s = stats.get(c.id) ?? { total: 0, venus: 0, absences: 0, dernier: null, prochain: null };
                  return (
                    <tr key={c.id}>
                      <td data-label={t("clients.colClient")}>
                        <Link href={`/dashboard/clients/${c.id}`} className="dash-strong-link">
                          {c.nom}
                        </Link>
                        {aOffrir.has(c.id) && (
                          <span className="fidelite-pastille" title={t("fidelite.carte.aOffrir")}>
                            🎁<span className="sr-only">{t("fidelite.carte.aOffrir")}</span>
                          </span>
                        )}
                      </td>
                      <td data-label={t("clients.colWhatsapp")} className="mono">
                        {c.telephone}
                      </td>
                      <td data-label={t("clients.colRdv")}>{s.total}</td>
                      <td data-label={t("clients.colAbsences")}>
                        {s.absences > 0 ? <span className="client-absences">{s.absences}</span> : "0"}
                      </td>
                      <td data-label={t("clients.colDerniere")}>{formaterDate(s.dernier, fuseau, locale)}</td>
                      <td data-label={t("clients.colProchain")}>{formaterDate(s.prochain, fuseau, locale)}</td>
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
