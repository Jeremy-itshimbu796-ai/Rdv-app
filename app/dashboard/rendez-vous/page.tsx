import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { FUSEAU_PAR_DEFAUT, tonaliteStatutRdv } from "@/lib/format";
import { Badge } from "@/components/Badge";
import { changerStatut } from "./actions";
import { AppointmentDetailButton } from "./appointment-modal";
import { obtenirLangue, obtenirTraducteur } from "@/lib/i18n/serveur";
import { localeIntl } from "@/lib/i18n/config";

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
  { valeur: "a_venir", cle: "aVenir" },
  { valeur: "passes", cle: "passes" },
  { valeur: "annules", cle: "annules" },
  { valeur: "tous", cle: "tous" },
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
  const langue = obtenirLangue();
  const t = obtenirTraducteur(langue);
  const formatDate = new Intl.DateTimeFormat(localeIntl(langue), {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: fuseau,
  });

  return (
    <div>
      <h1>{t("listeRdv.titre")}</h1>

      <div className="rdv-filters">
        {FILTRES.map((f) => (
          <a
            key={f.valeur}
            href={`/dashboard/rendez-vous?filtre=${f.valeur}`}
            className={`dash-btn-secondary dash-btn rdv-filter-link ${filtre === f.valeur ? "rdv-filter-active" : ""}`}
          >
            {t(`listeRdv.${f.cle}`)}
          </a>
        ))}
      </div>

      {appointments.length === 0 ? (
        <div className="dash-empty">{t("listeRdv.aucun")}</div>
      ) : (
        <div className="dash-table-scroll">
          <table className="dash-table">
            <thead>
              <tr>
                <th scope="col">{t("listeRdv.date")}</th>
                <th scope="col">{t("listeRdv.client")}</th>
                <th scope="col">{t("listeRdv.telephone")}</th>
                <th scope="col">{t("listeRdv.service")}</th>
                <th scope="col">{t("listeRdv.statut")}</th>
                <th scope="col">{t("listeRdv.actionsCol")}</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt.id}>
                  <td data-label={t("listeRdv.date")} className="mono">
                    {formatDate.format(new Date(appt.date_heure))}
                  </td>
                  <td data-label={t("listeRdv.client")}>{appt.client_nom}</td>
                  <td data-label={t("listeRdv.telephone")} className="mono">
                    {appt.client_telephone}
                  </td>
                  <td data-label={t("listeRdv.service")}>{appt.services?.nom ?? "—"}</td>
                  <td data-label={t("listeRdv.statut")}>
                    <Badge tonalite={tonaliteStatutRdv(appt.statut)}>{t(`statuts.rdv.${appt.statut}`)}</Badge>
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
