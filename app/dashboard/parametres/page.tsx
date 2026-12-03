import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { mettreAJourBusiness, mettreAJourHoraires, mettreAJourImageBusiness } from "./actions";
import { ParametresTabs } from "./parametres-tabs";
import { JOURS } from "./jours";
import "../agenda/agenda.css";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

export default async function ParametresPage() {
  const supabase = createClient();
  const business = await exigerBusiness();

  const [{ data: horaires }, { data: equipe }] = await Promise.all([
    supabase
      .from("business_hours")
      .select("*")
      .eq("business_id", business.id)
      .order("jour_semaine", { ascending: true }),
    supabase.from("collaborateurs").select("id, nom").eq("business_id", business.id).eq("actif", true).order("ordre"),
  ]);

  const horaireDuJour = (jour: number) =>
    horaires?.find((h) => h.jour_semaine === jour) ?? {
      ferme: false,
      heure_ouverture: "09:00",
      heure_fermeture: "18:00",
    };
  const horairesParJour = JOURS.map((_, jour) => horaireDuJour(jour));

  return (
    <div>
      <h1>{obtenirTraducteur()("parametres.titre")}</h1>

      <ParametresTabs
        business={business}
        equipe={(equipe ?? []).map((m) => ({ id: m.id as string, nom: m.nom as string }))}
        jours={JOURS}
        horaires={horairesParJour}
        mettreAJourBusiness={mettreAJourBusiness}
        mettreAJourHoraires={mettreAJourHoraires}
        mettreAJourImageBusiness={mettreAJourImageBusiness}
      />
    </div>
  );
}
