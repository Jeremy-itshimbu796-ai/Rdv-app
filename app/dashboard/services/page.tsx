import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { ajouterService, modifierService, toggleService, supprimerService } from "./actions";
import { ServicesManager } from "./services-manager";

export default async function ServicesPage() {
  const supabase = createClient();
  const business = await exigerBusiness();

  const { data: services } = await supabase
    .from("services")
    .select("*")
    .eq("business_id", business.id)
    .order("created_at", { ascending: true });

  return (
    <ServicesManager
      services={services ?? []}
      ajouterService={ajouterService}
      modifierService={modifierService}
      toggleService={toggleService}
      supprimerService={supprimerService}
    />
  );
}
