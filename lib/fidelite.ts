/**
 * Carte de fidélité : une récompense toutes les `seuil` visites terminées.
 * Exemple avec un seuil de 10 : à la 10e visite, une récompense est gagnée ; le compteur repart à 0.
 */
export type EtatFidelite = {
  /** Visites comptées sur la carte en cours (0 à seuil - 1). */
  progression: number;
  /** Visites restantes avant la prochaine récompense. */
  restantes: number;
  /** Récompenses gagnées et pas encore offertes. */
  disponibles: number;
};

export const SEUILS_FIDELITE = [5, 6, 8, 10, 12, 15, 20] as const;
export const DELAIS_RELANCE = [30, 45, 60, 90, 120, 180] as const;

export function etatFidelite(visites: number, seuil: number, utilisees: number): EtatFidelite {
  const s = Math.max(1, Math.floor(seuil));
  const v = Math.max(0, Math.floor(visites));
  const gagnees = Math.floor(v / s);
  const progression = v % s;
  return {
    progression,
    restantes: s - progression,
    disponibles: Math.max(0, gagnees - Math.max(0, Math.floor(utilisees))),
  };
}

/** Un client est à relancer s'il est déjà venu, n'a rien de prévu et n'est pas revenu depuis `jours` jours. */
export function estARelancer(
  derniereVisite: string | null,
  prochainRdv: string | null,
  jours: number,
  maintenant = Date.now(),
): boolean {
  if (!derniereVisite || prochainRdv) return false;
  return maintenant - new Date(derniereVisite).getTime() >= jours * 86_400_000;
}
