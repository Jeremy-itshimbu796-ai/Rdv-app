/**
 * Logique d'affichage de l'agenda, sans React : placement des blocs, chevauchements.
 * Testée unitairement (tests/agenda.test.ts).
 */
import { heureEnMinutes } from "./fuseau";

export type BlocAgenda = {
  id: string;
  /** Minutes depuis minuit, heure locale du commerce. */
  debut: number;
  fin: number;
};

export type BlocPlace<T extends BlocAgenda> = T & { colonne: number; colonnes: number };

/**
 * Répartit des blocs qui se chevauchent en colonnes côte à côte (comme un agenda papier).
 * Chaque groupe de blocs liés par un chevauchement partage le même nombre de colonnes.
 */
export function placerBlocs<T extends BlocAgenda>(blocs: T[]): BlocPlace<T>[] {
  const tries = [...blocs].sort((a, b) => a.debut - b.debut || b.fin - a.fin);
  const resultat: BlocPlace<T>[] = [];
  let groupe: BlocPlace<T>[] = [];
  let finGroupe = -1;
  let finsColonnes: number[] = [];

  const fermerGroupe = () => {
    const total = finsColonnes.length || 1;
    for (const b of groupe) b.colonnes = total;
    resultat.push(...groupe);
    groupe = [];
    finsColonnes = [];
  };

  for (const bloc of tries) {
    if (groupe.length && bloc.debut >= finGroupe) fermerGroupe();
    let colonne = finsColonnes.findIndex((fin) => fin <= bloc.debut);
    if (colonne === -1) {
      colonne = finsColonnes.length;
      finsColonnes.push(bloc.fin);
    } else {
      finsColonnes[colonne] = bloc.fin;
    }
    groupe.push({ ...bloc, colonne, colonnes: 1 });
    finGroupe = Math.max(finGroupe, bloc.fin);
  }
  if (groupe.length) fermerGroupe();
  return resultat;
}

export type Horaire = { jour_semaine: number; ferme: boolean; heure_ouverture: string; heure_fermeture: string };

/**
 * Plage horaire affichée par l'agenda : de l'ouverture la plus tôt à la fermeture la plus tardive
 * de la semaine, élargie aux rendez-vous hors horaires, arrondie à l'heure. 8 h – 19 h par défaut.
 */
export function plageAffichee(horaires: Horaire[], blocs: BlocAgenda[]): { debut: number; fin: number } {
  const ouverts = horaires.filter((h) => !h.ferme);
  let debut = ouverts.length ? Math.min(...ouverts.map((h) => heureEnMinutes(h.heure_ouverture.slice(0, 5)))) : 8 * 60;
  let fin = ouverts.length ? Math.max(...ouverts.map((h) => heureEnMinutes(h.heure_fermeture.slice(0, 5)))) : 19 * 60;
  for (const b of blocs) {
    debut = Math.min(debut, b.debut);
    fin = Math.max(fin, b.fin);
  }
  debut = Math.max(0, Math.floor(debut / 60) * 60);
  fin = Math.min(24 * 60, Math.ceil(fin / 60) * 60);
  if (fin - debut < 4 * 60) fin = Math.min(24 * 60, debut + 4 * 60);
  return { debut, fin };
}

/** Arrondit au quart d'heure inférieur (création d'un rendez-vous au clic). */
export function arrondirQuartDHeure(minutes: number): number {
  // Petite marge : un clic pile sur 15 h 00 peut donner 899,999… à cause des pixels fractionnaires.
  return Math.max(0, Math.floor((minutes + 1e-6) / 15) * 15);
}
