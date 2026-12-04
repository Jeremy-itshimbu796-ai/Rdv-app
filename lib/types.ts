export interface Business {
  id: string;
  owner_id: string;
  nom: string;
  slug: string;
  telephone: string;
  adresse: string | null;
  description: string | null;
  logo_url: string | null;
  banniere_url: string | null;
  fuseau_horaire: string;
  plan: "trial" | "active" | "suspended";
  trial_ends_at: string;
  created_at: string;
  /** Phase 1 (migration 202612020001) */
  alertes_whatsapp?: boolean;
  notifications_vues_le?: string | null;
  demarrage_masque?: boolean;
  /** Phase 2 (migration 202612030001) */
  lien_avis_google?: string | null;
  delai_modification_heures?: number;
  avis_actifs?: boolean;
  /** Phase 3 (migration 202612040001) */
  calendrier_token?: string | null;
  /** Pays, code ISO à 2 lettres (migration 202612060001) */
  pays?: string;
  /** Localisation (migration 202612050001) */
  latitude?: number | null;
  longitude?: number | null;
  indications?: string | null;
  commune?: string | null;
  ville?: string | null;
  photo_devanture_url?: string | null;
  /** Fidélité et relances (migration 202612080001) */
  fidelite_active?: boolean;
  fidelite_seuil?: number;
  fidelite_recompense?: string | null;
  relance_jours?: number;
}

export interface Service {
  id: string;
  business_id: string;
  nom: string;
  description: string | null;
  prix: number;
  duree_minutes: number;
  date_fin: string | null;
  actif: boolean;
}

export interface BusinessHour {
  id: string;
  business_id: string;
  jour_semaine: number; // 0 = dimanche ... 6 = samedi
  heure_ouverture: string;
  heure_fermeture: string;
  ferme: boolean;
}

export interface Appointment {
  id: string;
  business_id: string;
  service_id: string | null;
  client_nom: string;
  client_telephone: string;
  date_heure: string;
  duree_minutes: number;
  statut: "confirme" | "annule" | "termine" | "no_show";
  notes: string | null;
  client_id?: string | null;
  source?: "en_ligne" | "manuel";
  annule_le?: string | null;
  annule_par?: "client" | "pro" | null;
}

export interface Client {
  id: string;
  business_id: string;
  nom: string;
  telephone: string;
  notes: string | null;
  created_at: string;
}

export interface Indisponibilite {
  id: string;
  business_id: string;
  debut: string;
  fin: string;
  motif: string | null;
}
