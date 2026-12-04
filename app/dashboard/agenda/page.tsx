import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { lireParam } from "@/lib/format";
import { plageAffichee, type Horaire } from "@/lib/agenda";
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
import { Agenda, type ColonneAgenda, type IndispoAgenda, type MembreAgenda, type RdvAgenda } from "./agenda";
import "./agenda.css";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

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
  collaborateur_id: string | null;
};

const UUID = /^[0-9a-f-]{36}$/i;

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
  const filtreParam = lireParam(searchParams.collab);
  const supabase = createClient();

  const [
    { data: horaires },
    { data: services },
    { data: rdvs },
    { data: indispos },
    { data: clientInitial },
    { data: collaborateurs },
    { data: horairesPerso },
  ] = await Promise.all([
    supabase
      .from("business_hours")
      .select("jour_semaine, ferme, heure_ouverture, heure_fermeture")
      .eq("business_id", business.id),
    supabase.from("services").select("id, nom, duree_minutes, prix, actif").eq("business_id", business.id).order("nom"),
    supabase
      .from("appointments")
      .select(
        "id, client_id, client_nom, client_telephone, date_heure, duree_minutes, statut, notes, service_id, source, cancellation_token, collaborateur_id",
      )
      .eq("business_id", business.id)
      .neq("statut", "annule")
      .gte("date_heure", debutPeriode.toISOString())
      .lt("date_heure", finPeriode.toISOString())
      .order("date_heure"),
    supabase
      .from("indisponibilites")
      .select("id, debut, fin, motif, collaborateur_id")
      .eq("business_id", business.id)
      .lt("debut", finPeriode.toISOString())
      .gt("fin", debutPeriode.toISOString()),
    UUID.test(clientParam)
      ? supabase.from("clients").select("id, nom, telephone").eq("id", clientParam).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("collaborateurs")
      .select("id, nom, couleur, actif, ordre")
      .eq("business_id", business.id)
      .order("ordre")
      .order("nom"),
    supabase
      .from("collaborateur_horaires")
      .select("collaborateur_id, jour_semaine, ferme, heure_ouverture, heure_fermeture"),
  ]);

  const equipe: MembreAgenda[] = (collaborateurs ?? []).map((c) => ({
    id: c.id as string,
    nom: c.nom as string,
    couleur: c.couleur as string,
    actif: Boolean(c.actif),
  }));
  const filtre = equipe.some((m) => m.id === filtreParam) ? filtreParam : "";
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
      collaborateurId: r.collaborateur_id,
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
        collaborateurId: i.collaborateur_id ?? null,
      });
    }
  }

  // Horaires : ceux de l'employé s'il en a, sinon ceux du commerce.
  const horairesCommerce: Horaire[] = (horaires ?? []).map((h) => ({
    jour_semaine: h.jour_semaine as number,
    ferme: Boolean(h.ferme),
    heure_ouverture: String(h.heure_ouverture),
    heure_fermeture: String(h.heure_fermeture),
  }));
  const horaireDe = (jour: string, collaborateurId: string | null) => {
    const dow = jourDeSemaine(jour);
    const perso = collaborateurId
      ? (horairesPerso ?? []).find((h) => h.collaborateur_id === collaborateurId && h.jour_semaine === dow)
      : undefined;
    const h = perso ?? horairesCommerce.find((x) => x.jour_semaine === dow);
    return h
      ? {
          ferme: Boolean(h.ferme),
          ouverture: String(h.heure_ouverture).slice(0, 5),
          fermeture: String(h.heure_fermeture).slice(0, 5),
        }
      : null;
  };

  // Colonnes : une par employé (vue jour, toute l'équipe), sinon une par jour.
  let colonnes: ColonneAgenda[];
  if (vue === "jour" && equipe.length > 0 && !filtre) {
    const avecRdv = new Set(rendezVous.map((r) => r.collaborateurId));
    colonnes = equipe
      .filter((m) => m.actif || avecRdv.has(m.id))
      .map((m) => ({
        cle: m.id,
        jour: date,
        collaborateurId: m.id,
        titre: m.nom,
        couleur: m.couleur,
        horaire: horaireDe(date, m.id),
      }));
    if (avecRdv.has(null)) {
      colonnes.push({
        cle: "non-attribue",
        jour: date,
        collaborateurId: null,
        titre: obtenirTraducteur()("agenda.nonAttribue"),
        horaire: horaireDe(date, null),
      });
    }
  } else {
    colonnes = jours.map((jour) => ({
      cle: jour,
      jour,
      collaborateurId: filtre || "tous",
      titre: null,
      horaire: horaireDe(jour, filtre || null),
    }));
  }

  // Plage affichée : toutes les ouvertures (commerce + employés), élargie aux rendez-vous.
  const toutesHoraires: Horaire[] = [
    ...horairesCommerce,
    ...(horairesPerso ?? []).map((h) => ({
      jour_semaine: h.jour_semaine as number,
      ferme: Boolean(h.ferme),
      heure_ouverture: String(h.heure_ouverture),
      heure_fermeture: String(h.heure_fermeture),
    })),
  ];
  const plage = plageAffichee(toutesHoraires, [
    ...rendezVous,
    ...indisponibilites.filter((i) => i.fin - i.debut < 24 * 60),
  ]);

  // Liste d'attente sur la période affichée (0 si la migration 202612070001 n'est pas exécutée).
  const { count: nbAttente } = await supabase
    .from("liste_attente")
    .select("id", { count: "exact", head: true })
    .eq("business_id", business.id)
    .eq("statut", "en_attente")
    .gte("jour", jours[0])
    .lte("jour", jours[jours.length - 1]);
  const nbEnAttente = nbAttente ?? 0;

  return (
    <Agenda
      enAttente={nbEnAttente}
      pays={business.pays ?? "CD"}
      vue={vue}
      date={date}
      jours={jours}
      aujourdhui={aujourdhui}
      maintenantMinutes={minutesDansJournee(maintenant, fuseau)}
      plage={plage}
      colonnes={colonnes}
      equipe={equipe}
      filtre={filtre}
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
