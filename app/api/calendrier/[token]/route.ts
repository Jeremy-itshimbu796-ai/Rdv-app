import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase-admin";
import { genererIcal, type EvenementIcal } from "@/lib/ical";

export const dynamic = "force-dynamic";

const JOURS_PASSES = 30;
const JOURS_A_VENIR = 180;

type Ligne = {
  id: string;
  client_nom: string;
  client_telephone: string;
  date_heure: string;
  duree_minutes: number;
  statut: string;
  notes: string | null;
  created_at: string;
  services: { nom: string } | { nom: string }[] | null;
  collaborateurs: { nom: string } | { nom: string }[] | null;
};

/**
 * Flux iCal privé d'un commerce : /api/calendrier/<jeton>.ics (option ?employe=<id>).
 * Le jeton secret (businesses.calendrier_token) remplace la connexion : Google Agenda
 * ne sait pas s'authentifier. Il peut être régénéré depuis Paramètres > Agenda Google.
 */
export async function GET(request: NextRequest, { params }: { params: { token: string } }) {
  const jeton = z
    .string()
    .uuid()
    .safeParse(params.token.replace(/\.ics$/i, ""));
  if (!jeton.success) return new NextResponse("Introuvable", { status: 404 });

  const supabase = createAdminClient();
  const { data: business } = await supabase
    .from("businesses")
    .select("id, nom, adresse")
    .eq("calendrier_token", jeton.data)
    .maybeSingle();
  if (!business) return new NextResponse("Introuvable", { status: 404 });

  const employe = request.nextUrl.searchParams.get("employe");
  const maintenant = Date.now();
  let requete = supabase
    .from("appointments")
    .select(
      "id, client_nom, client_telephone, date_heure, duree_minutes, statut, notes, created_at, services(nom), collaborateurs(nom)",
    )
    .eq("business_id", business.id)
    .in("statut", ["confirme", "termine", "annule"])
    .gte("date_heure", new Date(maintenant - JOURS_PASSES * 86_400_000).toISOString())
    .lte("date_heure", new Date(maintenant + JOURS_A_VENIR * 86_400_000).toISOString())
    .order("date_heure")
    .limit(3000);
  if (employe && z.string().uuid().safeParse(employe).success) requete = requete.eq("collaborateur_id", employe);

  const { data, error } = await requete;
  if (error) return new NextResponse("Indisponible", { status: 503 });

  const evenements: EvenementIcal[] = ((data ?? []) as unknown as Ligne[]).map((r) => {
    const service = Array.isArray(r.services) ? r.services[0]?.nom : r.services?.nom;
    const membre = Array.isArray(r.collaborateurs) ? r.collaborateurs[0]?.nom : r.collaborateurs?.nom;
    const debut = new Date(r.date_heure);
    return {
      uid: `${r.id}@tonapp`,
      debut,
      fin: new Date(debut.getTime() + r.duree_minutes * 60_000),
      titre: `${r.client_nom}${service ? ` — ${service}` : ""}${membre ? ` (${membre})` : ""}`,
      description: [`WhatsApp : ${r.client_telephone}`, r.notes ? `Notes : ${r.notes}` : null]
        .filter(Boolean)
        .join("\n"),
      lieu: business.adresse ?? undefined,
      annule: r.statut === "annule",
      modifieLe: new Date(r.created_at),
    };
  });

  return new NextResponse(genererIcal(`TonApp — ${business.nom}`, evenements), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="tonapp.ics"',
      "Cache-Control": "private, max-age=300",
      "X-Robots-Tag": "noindex",
    },
  });
}
