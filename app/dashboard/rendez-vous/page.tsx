import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { FUSEAU_PAR_DEFAUT, LIBELLES_STATUT_RDV, tonaliteStatutRdv } from "@/lib/format";
import { Badge } from "@/components/Badge";
import { changerStatut } from "./actions";
import { AppointmentDetailButton } from "./appointment-modal";

type RendezVousListe = {
  id: string;
  client_nom: string;
  client_telephone: string;
  date_heure: string;
  statut: string;
  notes: string | null;
  services: { nom: string } | null;
};

const FILTRES = [
  { valeur: "a_venir", label: "À venir" },
  { valeur: "passes", label: "Passés" },
  { valeur: "annules", label: "Annulés" },
  { valeur: "tous", label: "Tous" },
] as const;

export default async function RendezVousPage({ searchParams }: { searchParams: { filtre?: string } }) {
  const supabase = createClient();
  const business = await exigerBusiness();

  const filtre = searchParams.filtre ?? "a_venir";
  const maintenant = new Date().toISOString();

  let query = supabase
    .from("appointments")
    .select("id, client_nom, client_telephone, date_heure, statut, notes, services(nom)")
    .eq("business_id", business.id)
    .limit(200);

  if (filtre === "a_venir") {
    query = query.eq("statut", "confirme").gte("date_heure", maintenant).order("date_heure", { ascending: true });
  } else if (filtre === "passes") {
    query = query
      .in("statut", ["confirme", "termine", "no_show"])
      .lt("date_heure", maintenant)
      .order("date_heure", { ascending: false });
  } else if (filtre === "annules") {
    query = query.eq("statut", "annule").order("date_heure", { ascending: false });
  } else {
    query = query.order("date_heure", { ascending: false });
  }

  const { data } = await query;
  const appointments = (data ?? []) as unknown as RendezVousListe[];

  const fuseau = business.fuseau_horaire || FUSEAU_PAR_DEFAUT;
  const formatDate = new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: fuseau,
  });

  return (
    <div>
      <h1>Rendez-vous</h1>

      <div className="rdv-filters">
        {FILTRES.map((f) => (
          <a
            key={f.valeur}
            href={`/dashboard/rendez-vous?filtre=${f.valeur}`}
            className={`dash-btn-secondary dash-btn rdv-filter-link ${filtre === f.valeur ? "rdv-filter-active" : ""}`}
          >
            {f.label}
          </a>
        ))}
      </div>

      {appointments.length === 0 ? (
        <div className="dash-empty">Aucun rendez-vous dans cette catégorie.</div>
      ) : (
        <div className="dash-table-scroll">
          <table className="dash-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Client</th>
                <th scope="col">Téléphone</th>
                <th scope="col">Service</th>
                <th scope="col">Statut</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt.id}>
                  <td data-label="Date" className="mono">
                    {formatDate.format(new Date(appt.date_heure))}
                  </td>
                  <td data-label="Client">{appt.client_nom}</td>
                  <td data-label="Téléphone" className="mono">
                    {appt.client_telephone}
                  </td>
                  <td data-label="Service">{appt.services?.nom ?? "—"}</td>
                  <td data-label="Statut">
                    <Badge tonalite={tonaliteStatutRdv(appt.statut)}>
                      {LIBELLES_STATUT_RDV[appt.statut] ?? appt.statut}
                    </Badge>
                  </td>
                  <td data-label="">
                    <AppointmentDetailButton
                      appointment={appt}
                      filtre={filtre}
                      fuseau={fuseau}
                      action={changerStatut}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
