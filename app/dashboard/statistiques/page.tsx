import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { FUSEAU_PAR_DEFAUT, formaterMontant, lireParam } from "@/lib/format";
import { calculerStatistiques, type RdvStat } from "@/lib/statistiques";
import "./statistiques.css";

const PERIODES = [
  { valeur: "30", label: "30 jours", jours: 30 },
  { valeur: "90", label: "3 mois", jours: 90 },
  { valeur: "365", label: "12 mois", jours: 365 },
] as const;

type SearchParams = Record<string, string | string[] | undefined>;

type Ligne = {
  date_heure: string;
  statut: string;
  source: string | null;
  client_id: string | null;
  services: { nom: string; prix: number } | { nom: string; prix: number }[] | null;
};

function Barres({
  donnees,
  format = (n) => String(n),
}: {
  donnees: { libelle: string; valeur: number }[];
  format?: (n: number) => string;
}) {
  const max = Math.max(1, ...donnees.map((d) => d.valeur));
  return (
    <ul className="stat-barres">
      {donnees.map((d) => (
        <li key={d.libelle}>
          <span className="stat-barres-libelle">{d.libelle}</span>
          <span className="stat-barres-piste" aria-hidden="true">
            <span style={{ inlineSize: `${(d.valeur / max) * 100}%` }} />
          </span>
          <span className="stat-barres-valeur">{format(d.valeur)}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function StatistiquesPage({ searchParams }: { searchParams: SearchParams }) {
  const business = await exigerBusiness();
  const fuseau = business.fuseau_horaire || FUSEAU_PAR_DEFAUT;
  const periode = PERIODES.find((p) => p.valeur === lireParam(searchParams.periode)) ?? PERIODES[0];
  const depuis = new Date(Date.now() - periode.jours * 86_400_000).toISOString();
  const jusqua = new Date().toISOString();

  const supabase = createClient();
  const [{ data, error }, { count: nouveauxClients }] = await Promise.all([
    supabase
      .from("appointments")
      .select("date_heure, statut, source, client_id, services(nom, prix)")
      .eq("business_id", business.id)
      .gte("date_heure", depuis)
      .lte("date_heure", jusqua)
      .order("date_heure")
      .limit(5000),
    supabase
      .from("clients")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id)
      .gte("created_at", depuis),
  ]);
  if (error) throw new Error("STATISTIQUES_INDISPONIBLES");

  const rdvs: RdvStat[] = ((data ?? []) as unknown as Ligne[]).map((r) => {
    const s = Array.isArray(r.services) ? r.services[0] : r.services;
    return {
      date_heure: r.date_heure,
      statut: r.statut,
      source: r.source,
      client_id: r.client_id,
      service_nom: s?.nom ?? null,
      prix: s?.prix ?? null,
    };
  });
  const s = calculerStatistiques(rdvs, fuseau, periode.jours > 120 ? "mois" : "semaine");
  const pct = (n: number | null) => (n === null ? "—" : `${n} %`);

  return (
    <div className="stats">
      <div className="dash-page-header">
        <div>
          <h1>Statistiques</h1>
          <p className="dash-muted">
            Rendez-vous passés des {periode.label.toLowerCase()} derniers (heure de votre commerce).
          </p>
        </div>
        <nav className="stats-periodes" aria-label="Période">
          {PERIODES.map((p) => (
            <Link
              key={p.valeur}
              href={`/dashboard/statistiques?periode=${p.valeur}`}
              className={`dash-chip ${p.valeur === periode.valeur ? "dash-chip-active" : ""}`}
              aria-current={p.valeur === periode.valeur ? "page" : undefined}
            >
              {p.label}
            </Link>
          ))}
        </nav>
      </div>

      {s.total === 0 && s.annules === 0 ? (
        <div className="dash-empty">
          Pas encore de rendez-vous sur cette période. Les statistiques apparaîtront dès vos premières visites.
        </div>
      ) : (
        <>
          <div className="dash-stats-grid stats-cles">
            <div className="dash-stat-box highlight">
              <span className="dash-stat-label">Chiffre d&apos;affaires (visites terminées)</span>
              <span className="dash-stat-value">{formaterMontant(s.chiffreAffaires)}</span>
              {s.panierMoyen !== null && (
                <span className="stats-sous-valeur">Panier moyen : {formaterMontant(s.panierMoyen)}</span>
              )}
            </div>
            <div className="dash-stat-box">
              <span className="dash-stat-label">Rendez-vous</span>
              <span className="dash-stat-value">{s.total}</span>
              <span className="stats-sous-valeur">
                {s.termines} venus · {s.aVenir} à venir
              </span>
            </div>
            <div className="dash-stat-box">
              <span className="dash-stat-label">Taux d&apos;absence</span>
              <span
                className={`dash-stat-value ${s.tauxAbsence !== null && s.tauxAbsence >= 15 ? "stats-alerte" : ""}`}
              >
                {pct(s.tauxAbsence)}
              </span>
              <span className="stats-sous-valeur">
                {s.absences} absence{s.absences > 1 ? "s" : ""} · {pct(s.tauxAnnulation)} d&apos;annulations
              </span>
            </div>
            <div className="dash-stat-box">
              <span className="dash-stat-label">Réservations en ligne</span>
              <span className="dash-stat-value">{pct(s.partEnLigne)}</span>
              <span className="stats-sous-valeur">du total des rendez-vous</span>
            </div>
            <div className="dash-stat-box">
              <span className="dash-stat-label">Clients</span>
              <span className="dash-stat-value">{s.clientsDistincts}</span>
              <span className="stats-sous-valeur">
                {nouveauxClients ?? 0} nouveaux · {s.clientsFideles} revenus 2 fois ou plus
              </span>
            </div>
          </div>

          {s.tauxAbsence !== null && s.tauxAbsence >= 15 && (
            <p className="stats-conseil">
              💡 Plus de 15 % d&apos;absences : vérifiez que les rappels WhatsApp sont actifs (formule Pro) et pensez à
              marquer « Client absent » dans l&apos;agenda pour suivre les clients concernés.
            </p>
          )}

          <div className="stats-grille">
            <section className="dash-card">
              <h2 className="dash-card-title">Évolution</h2>
              <Barres
                donnees={s.evolution.map((e) => ({ libelle: e.libelle, valeur: e.nombre }))}
                format={(n) => `${n} rdv`}
              />
            </section>

            <section className="dash-card">
              <h2 className="dash-card-title">Prestations les plus demandées</h2>
              <Barres donnees={s.topServices.map((t) => ({ libelle: t.nom, valeur: t.nombre }))} />
            </section>

            <section className="dash-card">
              <h2 className="dash-card-title">Jours les plus chargés</h2>
              <Barres donnees={s.parJour.map((j) => ({ libelle: j.libelle, valeur: j.nombre }))} />
            </section>

            <section className="dash-card">
              <h2 className="dash-card-title">Heures les plus demandées</h2>
              <Barres donnees={s.parHeure.map((h) => ({ libelle: `${h.heure} h`, valeur: h.nombre }))} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}
