import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { EquipeManager, type Membre } from "./equipe-manager";
import "../agenda/agenda.css";
import "./equipe.css";

export default async function EquipePage() {
  const business = await exigerBusiness();
  const supabase = createClient();

  const [
    { data: collaborateurs },
    { data: services },
    { data: liens },
    { data: horairesPerso },
    { data: horairesCommerce },
  ] = await Promise.all([
    supabase
      .from("collaborateurs")
      .select("id, nom, couleur, actif, ordre")
      .eq("business_id", business.id)
      .order("ordre")
      .order("nom"),
    supabase.from("services").select("id, nom, actif").eq("business_id", business.id).order("nom"),
    supabase.from("service_collaborateurs").select("service_id, collaborateur_id"),
    supabase
      .from("collaborateur_horaires")
      .select("collaborateur_id, jour_semaine, ferme, heure_ouverture, heure_fermeture"),
    supabase
      .from("business_hours")
      .select("jour_semaine, ferme, heure_ouverture, heure_fermeture")
      .eq("business_id", business.id),
  ]);

  const listeServices = (services ?? []).map((s) => ({
    id: s.id as string,
    nom: s.nom as string,
    actif: Boolean(s.actif),
  }));
  const parService = new Map<string, string[]>();
  for (const l of liens ?? []) {
    parService.set(l.service_id, [...(parService.get(l.service_id) ?? []), l.collaborateur_id]);
  }

  const horaireCommerce = (jour: number) => {
    const h = (horairesCommerce ?? []).find((x) => x.jour_semaine === jour);
    return {
      ferme: h ? Boolean(h.ferme) : jour === 0,
      ouverture: h ? String(h.heure_ouverture).slice(0, 5) : "09:00",
      fermeture: h ? String(h.heure_fermeture).slice(0, 5) : "18:00",
    };
  };

  const membres: Membre[] = (collaborateurs ?? []).map((c) => {
    const perso = (horairesPerso ?? []).filter((h) => h.collaborateur_id === c.id);
    return {
      id: c.id,
      nom: c.nom,
      couleur: c.couleur,
      actif: c.actif,
      serviceIds: listeServices
        .filter((s) => {
          const lignes = parService.get(s.id);
          return !lignes || lignes.includes(c.id);
        })
        .map((s) => s.id),
      horaires: perso.length
        ? Array.from({ length: 7 }, (_, jour) => {
            const h = perso.find((x) => x.jour_semaine === jour);
            return h
              ? {
                  ferme: Boolean(h.ferme),
                  ouverture: String(h.heure_ouverture).slice(0, 5),
                  fermeture: String(h.heure_fermeture).slice(0, 5),
                }
              : horaireCommerce(jour);
          })
        : null,
    };
  });

  return (
    <EquipeManager
      membres={membres}
      services={listeServices}
      horairesCommerce={Array.from({ length: 7 }, (_, jour) => horaireCommerce(jour))}
    />
  );
}
