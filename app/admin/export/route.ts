import { NextResponse, type NextRequest } from "next/server";
import { creerClientAdminVerifie } from "@/lib/admin-auth";
import { LIBELLES_STATUT_PAIEMENT, libelleFormule, libelleStatutBusiness } from "@/lib/format";
import {
  listerBusinesses,
  listerPaiements,
  lireFiltreFormule,
  lireFiltrePaiement,
  lireFiltreStatut,
} from "@/lib/admin-queries";
import { versCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

const LIMITE_EXPORT = 5000;

export async function GET(request: NextRequest) {
  let supabase;
  try {
    ({ supabase } = await creerClientAdminVerifie());
  } catch {
    return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  }

  const params = request.nextUrl.searchParams;
  const type = params.get("type");
  const date = new Date().toISOString().slice(0, 10);

  let csv: string;
  let nomFichier: string;

  if (type === "commerces") {
    const { lignes, erreur } = await listerBusinesses(supabase, {
      recherche: params.get("q") ?? "",
      statut: lireFiltreStatut(params.get("statut") ?? ""),
      formule: lireFiltreFormule(params.get("formule") ?? ""),
      page: null,
      limite: LIMITE_EXPORT,
    });
    if (erreur) return NextResponse.json({ error: "Export impossible." }, { status: 500 });

    csv = versCsv(
      ["Nom", "Lien public", "Téléphone", "Statut", "Formule", "Fin d'essai", "Fin d'abonnement", "Inscrit le"],
      lignes.map((b) => [
        b.nom,
        `/${b.slug}`,
        b.telephone,
        libelleStatutBusiness(b.plan, b.trial_ends_at),
        b.formule ? libelleFormule(b.formule) : "",
        b.trial_ends_at?.slice(0, 10) ?? "",
        b.fin_abonnement?.slice(0, 10) ?? "",
        b.created_at.slice(0, 10),
      ]),
    );
    nomFichier = `commerces-${date}.csv`;
  } else if (type === "paiements") {
    const { lignes, erreur } = await listerPaiements(supabase, {
      statut: lireFiltrePaiement(params.get("statut") ?? ""),
      page: null,
      limite: LIMITE_EXPORT,
    });
    if (erreur) return NextResponse.json({ error: "Export impossible." }, { status: 500 });

    csv = versCsv(
      ["Date", "Commerce", "Formule", "Montant", "Devise", "Méthode", "Statut", "Fin de période"],
      lignes.map((p) => [
        p.created_at.slice(0, 10),
        p.business_nom ?? "",
        p.plan_id ? libelleFormule(p.plan_id) : "",
        p.montant.toFixed(2),
        p.devise,
        p.methode_paiement ?? "",
        LIBELLES_STATUT_PAIEMENT[p.statut] ?? p.statut,
        p.periode_fin?.slice(0, 10) ?? "",
      ]),
    );
    nomFichier = `paiements-${date}.csv`;
  } else {
    return NextResponse.json({ error: "Type d'export inconnu." }, { status: 400 });
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nomFichier}"`,
      "Cache-Control": "no-store",
    },
  });
}
