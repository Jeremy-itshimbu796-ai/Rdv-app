import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { lireParam } from "@/lib/format";
import { plageAffichee } from "@/lib/agenda";
import {
  FUSEAU_DEFAUT,
  ajouterJours,
  debutSemaine,
  estJour,
  jourDeSemaine,
  jourLocal,
  minutesDansJournee,
  versUtc,
} from "@/lib/fuseau";
import { Agenda, type IndispoAgenda, type RdvAgenda } from "./agenda";
import "./agenda.css";

type SearchParams = Record<string, string | string[] | undefined>;

type LigneRdv = {
  id: string;
  client_id: string | null;
  client_nom: string;
  client_telephone: string;
  date_heure: string;
  duree_minutes: number;
  statut: string;
  notes: string | null;
  service_id: string | null;
  source: string | null;
  cancellation_token: string;
};

export default async function AgendaPage({ searchParams }: { searchParams: SearchParams }) {
  const business = await exigerBusiness();
  const fuseau = business.fuseau_horaire || FUSEAU_DEFAUT;
  const maintenant = new Date();
  const aujourdhui = jourLocal(maintenant, fuseau);

  const vue = lireParam(searchParams.vue) === "semaine" ? "semaine" : "jour";
  const dateDemandee = lireParam(searchParams.date);
  const date = estJour(dateDemandee) ? dateDemandee : aujourdhui;
  const premierJour = vue === "semaine" ? debutSemaine(date) : date;
  const jours = Array.from({ length: vue === "semaine" ? 7 : 1 }, (_, i) => ajouterJours(premierJour, i));
  const debutPeriode = versUtc(jours[0], "00:00", fuseau);
  const finPeriode = versUtc(ajouterJours(jours[jours.length - 1], 1), "00:00", fuseau);

  const clientParam = lireParam(searchParams.client);
  const supabase = createClient();

  const [{ data: horaires }, { data: services }, { data: rdvs }, { data: indispos }, { data: clientInitial }] =
    await Promise.all([
      supabase
        .from("business_hours")
        .select("jour_semaine, ferme, heure_ouverture, heure_fermeture")
        .eq("business_id", business.id),
      supabase
        .from("services")
        .select("id, nom, duree_minutes, prix, actif")
        .eq("business_id", business.id)
        .order("nom"),
      supabase
        .from("appointments")
        .select(
          "id, client_id, client_nom, client_telephone, date_heure, duree_minutes, statut, notes, service_id, source, cancellation_token",
        )
        .eq("business_id", business.id)
        .neq("statut", "annule")
        .gte("date_heure", debutPeriode.toISOString())
        .lt("date_heure", finPeriode.toISOString())
        .order("date_heure"),
      supabase
        .from("indisponibilites")
        .select("id, debut, fin, motif")
        .eq("business_id", business.id)
        .lt("debut", finPeriode.toISOString())
        .gt("fin", debutPeriode.toISOString()),
      /^[0-9a-f-]{36}$/i.test(clientParam)
        ? supabase.from("clients").select("id, nom, telephone").eq("id", clientParam).maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

  const nomsServices = new Map((services ?? []).map((s) => [s.id as string, s.nom as string]));

  const rendezVous: RdvAgenda[] = ((rdvs ?? []) as LigneRdv[]).map((r) => {
    const debut = new Date(r.date_heure);
    const minutes = minutesDansJournee(debut, fuseau);
    return {
      id: r.id,
      jour: jourLocal(debut, fuseau),
      debut: minutes,
      fin: Math.min(24 * 60, minutes + r.duree_minutes),
      clientId: r.client_id,
      clientNom: r.client_nom,
      clientTelephone: r.client_telephone,
      serviceId: r.service_id,
      serviceNom: r.service_id ? (nomsServices.get(r.service_id) ?? null) : null,
      duree: r.duree_minutes,
      statut: r.statut,
      notes: r.notes,
      enLigne: r.source !== "manuel",
      token: r.cancellation_token,
    };
  });

  // Une indisponibilité de plusieurs jours est découpée jour par jour.
  const indisponibilites: IndispoAgenda[] = [];
  for (const i of indispos ?? []) {
    const debut = new Date(i.debut);
    const fin = new Date(i.fin);
    for (const jour of jours) {
      const debutJour = versUtc(jour, "00:00", fuseau);
      const finJour = versUtc(ajouterJours(jour, 1), "00:00", fuseau);
      if (fin <= debutJour || debut >= finJour) continue;
      indisponibilites.push({
        id: i.id,
        jour,
        debut: debut <= debutJour ? 0 : minutesDansJournee(debut, fuseau),
        fin: fin >= finJour ? 24 * 60 : minutesDansJournee(fin, fuseau),
        motif: i.motif,
        debutIso: i.debut,
        finIso: i.fin,
      });
    }
  }

  const horairesListe = (horaires ?? []).map((h) => ({
    jour_semaine: h.jour_semaine as number,
    ferme: Boolean(h.ferme),
    heure_ouverture: String(h.heure_ouverture),
    heure_fermeture: String(h.heure_fermeture),
  }));
  const horairesParJour = Object.fromEntries(
    jours.map((jour) => {
      const h = horairesListe.find((x) => x.jour_semaine === jourDeSemaine(jour));
      return [
        jour,
        h
          ? { ferme: h.ferme, ouverture: h.heure_ouverture.slice(0, 5), fermeture: h.heure_fermeture.slice(0, 5) }
          : null,
      ];
    }),
  );
  // Les blocs « toute la journée » n'élargissent pas la plage affichée.
  const plage = plageAffichee(horairesListe, [
    ...rendezVous,
    ...indisponibilites.filter((i) => i.fin - i.debut < 24 * 60),
  ]);

  return (
    <Agenda
      vue={vue}
      date={date}
      jours={jours}
      aujourdhui={aujourdhui}
      maintenantMinutes={minutesDansJournee(maintenant, fuseau)}
      plage={plage}
      horairesParJour={horairesParJour}
      rendezVous={rendezVous}
      indisponibilites={indisponibilites}
      services={(services ?? []).map((s) => ({
        id: s.id as string,
        nom: s.nom as string,
        duree: s.duree_minutes as number,
        actif: Boolean(s.actif),
      }))}
      fuseau={fuseau}
      clientInitial={clientInitial ?? null}
      ouvrirCreation={lireParam(searchParams.nouveau) === "1"}
    />
  );
}
