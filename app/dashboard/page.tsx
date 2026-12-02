import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { FUSEAU_PAR_DEFAUT, LIBELLES_STATUT_RDV, tonaliteStatutRdv } from "@/lib/format";
import { ajouterJours, debutSemaine, jourLocal, versUtc } from "@/lib/fuseau";
import { Badge } from "@/components/Badge";
import { Pill } from "@/components/ui";
import { Demarrage, type EtapeDemarrage } from "./demarrage";

type RendezVousDuJour = {
  id: string;
  client_id: string | null;
  client_nom: string;
  date_heure: string;
  statut: string;
  source: string | null;
  services: { nom: string } | { nom: string }[] | null;
};

export default async function DashboardPage() {
  const business = await exigerBusiness();
  const fuseau = business.fuseau_horaire || FUSEAU_PAR_DEFAUT;
  const maintenant = new Date();
  const aujourdhui = jourLocal(maintenant, fuseau);
  const debutJour = versUtc(aujourdhui, "00:00", fuseau).toISOString();
  const finJour = versUtc(ajouterJours(aujourdhui, 1), "00:00", fuseau).toISOString();
  const lundi = debutSemaine(aujourdhui);
  const debutSem = versUtc(lundi, "00:00", fuseau).toISOString();
  const finSem = versUtc(ajouterJours(lundi, 7), "00:00", fuseau).toISOString();
  const il30Jours = new Date(maintenant.getTime() - 30 * 86_400_000).toISOString();

  const supabase = createClient();
  const compter = { count: "exact" as const, head: true };
  const [
    { data: duJour },
    { count: semaine },
    { count: nouveauxClients },
    { data: derniers30 },
    { count: nbServices },
    { count: nbHoraires },
    { count: nbRdv },
    { count: nbEnLigne },
  ] = await Promise.all([
    supabase
      .from("appointments")
      .select("id, client_id, client_nom, date_heure, statut, source, services(nom)")
      .eq("business_id", business.id)
      .neq("statut", "annule")
      .gte("date_heure", debutJour)
      .lt("date_heure", finJour)
      .order("date_heure"),
    supabase
      .from("appointments")
      .select("id", compter)
      .eq("business_id", business.id)
      .neq("statut", "annule")
      .gte("date_heure", debutSem)
      .lt("date_heure", finSem),
    supabase.from("clients").select("id", compter).eq("business_id", business.id).gte("created_at", il30Jours),
    supabase
      .from("appointments")
      .select("statut")
      .eq("business_id", business.id)
      .in("statut", ["termine", "no_show"])
      .gte("date_heure", il30Jours),
    supabase.from("services").select("id", compter).eq("business_id", business.id),
    supabase.from("business_hours").select("id", compter).eq("business_id", business.id),
    supabase.from("appointments").select("id", compter).eq("business_id", business.id),
    supabase.from("appointments").select("id", compter).eq("business_id", business.id).eq("source", "en_ligne"),
  ]);

  const rendezVous = ((duJour ?? []) as unknown as RendezVousDuJour[]).map((r) => ({
    ...r,
    service: Array.isArray(r.services) ? r.services[0]?.nom : r.services?.nom,
  }));
  const restants = rendezVous.filter((r) => r.statut === "confirme" && new Date(r.date_heure) > maintenant).length;
  const absences = (derniers30 ?? []).filter((r) => r.statut === "no_show").length;
  const tauxAbsence = derniers30?.length ? Math.round((absences / derniers30.length) * 100) : null;
  const heure = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: fuseau });

  const etapes: EtapeDemarrage[] = [
    {
      titre: "Ajouter vos prestations",
      detail: "Nom, durée et prix.",
      fait: (nbServices ?? 0) > 0,
      href: "/dashboard/services",
    },
    {
      titre: "Régler vos horaires d'ouverture",
      detail: "Les créneaux proposés en dépendent.",
      fait: (nbHoraires ?? 0) > 0,
      href: "/dashboard/parametres",
    },
    {
      titre: "Ajouter votre logo",
      detail: "Votre page inspire confiance.",
      fait: Boolean(business.logo_url),
      href: "/dashboard/parametres",
    },
    {
      titre: "Noter un rendez-vous dans l'agenda",
      detail: "Même ceux pris par téléphone.",
      fait: (nbRdv ?? 0) > 0,
      href: "/dashboard/agenda?nouveau=1",
    },
    {
      titre: "Recevoir une première réservation en ligne",
      detail: "Partagez votre lien sur WhatsApp.",
      fait: (nbEnLigne ?? 0) > 0,
      href: "/dashboard/parametres",
    },
  ];
  const afficherDemarrage = !business.demarrage_masque && etapes.some((e) => !e.fait);

  return (
    <div>
      <div className="dash-page-header accueil-hero">
        <div>
          <Pill teinte="blanc" className="accueil-date">
            {new Intl.DateTimeFormat("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              timeZone: fuseau,
            }).format(maintenant)}
          </Pill>
          <h1>Bonjour, {business.nom}</h1>
          <p className="dash-muted">
            {rendezVous.length === 0
              ? "Aucun rendez-vous aujourd'hui."
              : `${rendezVous.length} rendez-vous aujourd'hui${restants ? `, dont ${restants} à venir` : ""}.`}
          </p>
        </div>
        <div className="dash-page-actions">
          <Link href="/dashboard/agenda" className="dash-btn dash-btn-secondary">
            Ouvrir l&apos;agenda
          </Link>
          <Link href="/dashboard/agenda?nouveau=1" className="dash-btn">
            + Rendez-vous
          </Link>
        </div>
      </div>

      {afficherDemarrage && <Demarrage etapes={etapes} />}

      <div className="dash-stats-grid accueil-stats">
        <Link href="/dashboard/agenda" className="dash-stat-box dash-stat-link">
          <span className="dash-stat-label">Aujourd&apos;hui</span>
          <span className="dash-stat-value">{rendezVous.length}</span>
        </Link>
        <Link href="/dashboard/agenda?vue=semaine" className="dash-stat-box dash-stat-link">
          <span className="dash-stat-label">Cette semaine</span>
          <span className="dash-stat-value">{semaine ?? 0}</span>
        </Link>
        <Link href="/dashboard/clients" className="dash-stat-box dash-stat-link">
          <span className="dash-stat-label">Nouveaux clients (30 j)</span>
          <span className="dash-stat-value">{nouveauxClients ?? 0}</span>
        </Link>
        <div className="dash-stat-box">
          <span className="dash-stat-label">Absences (30 j)</span>
          <span className="dash-stat-value">{tauxAbsence === null ? "—" : `${tauxAbsence} %`}</span>
        </div>
      </div>

      <h2 className="dash-section-title">Aujourd&apos;hui</h2>
      {rendezVous.length === 0 ? (
        <div className="dash-empty">
          Journée libre pour l&apos;instant.{" "}
          <Link href="/dashboard/agenda?nouveau=1" className="dash-link">
            Ajouter un rendez-vous
          </Link>
        </div>
      ) : (
        <ul className="accueil-journee">
          {rendezVous.map((r) => (
            <li key={r.id} className={new Date(r.date_heure) < maintenant ? "accueil-passe" : ""}>
              <span className="accueil-heure mono">{heure.format(new Date(r.date_heure))}</span>
              <span className="accueil-client">
                {r.client_id ? (
                  <Link href={`/dashboard/clients/${r.client_id}`} className="dash-strong-link">
                    {r.client_nom}
                  </Link>
                ) : (
                  <strong>{r.client_nom}</strong>
                )}
                <span className="dash-muted">
                  {r.service ?? "Sans prestation précise"}
                  {r.source === "en_ligne" ? " · en ligne" : ""}
                </span>
              </span>
              <Badge tonalite={tonaliteStatutRdv(r.statut)}>{LIBELLES_STATUT_RDV[r.statut] ?? r.statut}</Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
