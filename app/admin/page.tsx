import Link from "next/link";
import { creerClientAdminVerifie } from "@/lib/admin-auth";
import { formaterDate, formaterMontant, libelleStatutBusiness, tonaliteStatutBusiness } from "@/lib/format";
import { Badge } from "@/components/Badge";
import { exigerSansErreur } from "@/lib/admin-queries";

export default async function AdminOverviewPage() {
  const { supabase } = await creerClientAdminVerifie();
  const maintenant = new Date().toISOString();
  const compter = { count: "exact" as const, head: true };
  const ilYA7Jours = new Date(Date.now() - 7 * 86_400_000).toISOString();

  // Requêtes indépendantes lancées en parallèle.
  const resultats = await Promise.all([
    supabase.from("businesses").select("id", compter),
    supabase.from("businesses").select("id", compter).eq("plan", "active"),
    supabase.from("businesses").select("id", compter).eq("plan", "trial").gt("trial_ends_at", maintenant),
    supabase.from("businesses").select("id", compter).eq("plan", "trial").lte("trial_ends_at", maintenant),
    supabase.from("businesses").select("id", compter).eq("plan", "suspended"),
    supabase.from("appointments").select("id", compter),
    supabase.from("subscription_payments").select("montant, devise").eq("statut", "successful"),
    supabase
      .from("businesses")
      .select("id, nom, slug, plan, trial_ends_at, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase.from("reminder_logs").select("id", compter).eq("statut", "failed").gte("created_at", ilYA7Jours),
    supabase
      .from("reminder_logs")
      .select("id, type_rappel, tentatives, erreur, created_at, appointments(businesses(id, nom))")
      .eq("statut", "failed")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  exigerSansErreur(resultats);
  const [
    { count: totalBusinesses },
    { count: businessesActifs },
    { count: essaisEnCours },
    { count: essaisExpires },
    { count: businessesSuspendus },
    { count: totalRendezVous },
    { data: paiementsReussis },
    { data: dernieresInscriptions },
    { count: rappelsEnEchec },
    { data: derniersEchecs },
  ] = resultats;

  // Les paiements peuvent être en USD (anciens) ou en CDF : un total par devise.
  const revenusParDevise = new Map<string, number>();
  for (const p of paiementsReussis ?? []) {
    revenusParDevise.set(p.devise ?? "USD", (revenusParDevise.get(p.devise ?? "USD") ?? 0) + Number(p.montant));
  }
  const revenuAffiche = revenusParDevise.size
    ? Array.from(revenusParDevise.entries())
        .map(([devise, total]) => formaterMontant(total, devise))
        .join(" + ")
    : formaterMontant(0, "CDF");

  const stats = [
    { label: "Commerces inscrits", valeur: totalBusinesses ?? 0, href: "/admin/businesses" },
    { label: "Abonnements actifs", valeur: businessesActifs ?? 0, href: "/admin/businesses?statut=active" },
    { label: "Essais en cours", valeur: essaisEnCours ?? 0, href: "/admin/businesses?statut=trial" },
    { label: "Essais expirés", valeur: essaisExpires ?? 0, href: "/admin/businesses?statut=expire" },
    { label: "Suspendus", valeur: businessesSuspendus ?? 0, href: "/admin/businesses?statut=suspended" },
    { label: "Rendez-vous créés (total)", valeur: totalRendezVous ?? 0, href: null },
    { label: "Rappels WhatsApp en échec (7 j)", valeur: rappelsEnEchec ?? 0, href: null },
  ];

  return (
    <div>
      <h1>Vue d&apos;ensemble</h1>

      <div className="dash-stats-grid">
        {stats.map((stat) =>
          stat.href ? (
            <Link key={stat.label} href={stat.href} className="dash-stat-box dash-stat-link">
              <span className="dash-stat-label">{stat.label}</span>
              <span className="dash-stat-value">{stat.valeur}</span>
            </Link>
          ) : (
            <div key={stat.label} className="dash-stat-box">
              <span className="dash-stat-label">{stat.label}</span>
              <span className="dash-stat-value">{stat.valeur}</span>
            </div>
          ),
        )}
        <Link href="/admin/paiements?statut=successful" className="dash-stat-box dash-stat-link highlight">
          <span className="dash-stat-label">Revenu total encaissé</span>
          <span className="dash-stat-value">{revenuAffiche}</span>
        </Link>
      </div>

      {derniersEchecs && derniersEchecs.length > 0 && (
        <>
          <h2 className="dash-section-title">Derniers rappels WhatsApp en échec</h2>
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Commerce</th>
                  <th scope="col">Type</th>
                  <th scope="col">Tentatives</th>
                  <th scope="col">Erreur</th>
                </tr>
              </thead>
              <tbody>
                {derniersEchecs.map((r) => {
                  const rdv = (Array.isArray(r.appointments) ? r.appointments[0] : r.appointments) as {
                    businesses: { id: string; nom: string } | { id: string; nom: string }[] | null;
                  } | null;
                  const business = Array.isArray(rdv?.businesses) ? rdv?.businesses[0] : rdv?.businesses;
                  return (
                    <tr key={r.id}>
                      <td data-label="Date">{formaterDate(r.created_at)}</td>
                      <td data-label="Commerce">
                        {business ? (
                          <Link href={`/admin/businesses/${business.id}`} className="dash-strong-link">
                            {business.nom}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td data-label="Type">
                        {r.type_rappel === "confirmation" ? "Confirmation" : `Rappel ${r.type_rappel}`}
                      </td>
                      <td data-label="Tentatives">{r.tentatives} / 3</td>
                      <td data-label="Erreur" className="dash-cell-erreur">
                        {(r.erreur ?? "—").slice(0, 160)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <h2 className="dash-section-title">Dernières inscriptions</h2>
      {!dernieresInscriptions?.length ? (
        <div className="dash-empty">Aucune inscription pour le moment.</div>
      ) : (
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th scope="col">Nom</th>
                <th scope="col">Lien public</th>
                <th scope="col">Statut</th>
                <th scope="col">Inscrit le</th>
              </tr>
            </thead>
            <tbody>
              {dernieresInscriptions.map((b) => (
                <tr key={b.id}>
                  <td data-label="Nom">
                    <Link href={`/admin/businesses/${b.id}`} className="dash-strong-link">
                      {b.nom}
                    </Link>
                  </td>
                  <td data-label="Lien public" className="mono">
                    /{b.slug}
                  </td>
                  <td data-label="Statut">
                    <Badge tonalite={tonaliteStatutBusiness(b.plan, b.trial_ends_at)}>
                      {libelleStatutBusiness(b.plan, b.trial_ends_at)}
                    </Badge>
                  </td>
                  <td data-label="Inscrit le">{formaterDate(b.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
