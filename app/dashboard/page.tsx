import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { FUSEAU_PAR_DEFAUT, LIBELLES_STATUT_RDV, tonaliteStatutRdv } from "@/lib/format";
import { Badge } from "@/components/Badge";
import SpotlightCard from "@/components/SpotlightCard";

type RendezVousDuJour = {
  id: string;
  client_nom: string;
  date_heure: string;
  statut: string;
  services: { nom: string } | null;
};

/** Date du jour (AAAA-MM-JJ) dans le fuseau du commerce, pas celui du serveur (UTC sur Vercel). */
function jourLocal(date: Date, fuseau: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: fuseau }).format(date);
}

export default async function DashboardPage() {
  const business = await exigerBusiness();
  const fuseau = business.fuseau_horaire || FUSEAU_PAR_DEFAUT;
  const maintenant = new Date();
  const aujourdhui = jourLocal(maintenant, fuseau);

  // Fenêtre large (±36 h) puis filtre exact sur la date locale : robuste quel que soit le fuseau.
  const { data } = await createClient()
    .from("appointments")
    .select("id, client_nom, date_heure, statut, services(nom)")
    .eq("business_id", business.id)
    .gte("date_heure", new Date(maintenant.getTime() - 36 * 3_600_000).toISOString())
    .lte("date_heure", new Date(maintenant.getTime() + 36 * 3_600_000).toISOString())
    .order("date_heure", { ascending: true });

  const rendezVous = ((data ?? []) as unknown as RendezVousDuJour[]).filter(
    (rdv) => jourLocal(new Date(rdv.date_heure), fuseau) === aujourdhui,
  );

  const heure = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: fuseau });

  return (
    <div>
      <h1>Bonjour, {business.nom}</h1>

      <h2 style={{ fontSize: 18, marginBottom: 16 }}>Rendez-vous d&apos;aujourd&apos;hui</h2>

      <>
        {rendezVous.length === 0 ? (
          <div className="dash-empty">Aucun rendez-vous prévu aujourd&apos;hui.</div>
        ) : (
          <SpotlightCard className="dash-table-card" spotlightColor="rgba(79, 168, 155, 0.15)">
            <table className="dash-table">
              <thead>
                <tr>
                  <th scope="col">Heure</th>
                  <th scope="col">Client</th>
                  <th scope="col">Service</th>
                  <th scope="col">Statut</th>
                </tr>
              </thead>
              <tbody>
                {rendezVous.map((rdv) => (
                  <tr key={rdv.id}>
                    <td data-label="Heure" className="mono">
                      {heure.format(new Date(rdv.date_heure))}
                    </td>
                    <td data-label="Client">{rdv.client_nom}</td>
                    <td data-label="Service">{rdv.services?.nom ?? "—"}</td>
                    <td data-label="Statut">
                      <Badge tonalite={tonaliteStatutRdv(rdv.statut)}>
                        {LIBELLES_STATUT_RDV[rdv.statut] ?? rdv.statut}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SpotlightCard>
        )}
      </>
    </div>
  );
}
