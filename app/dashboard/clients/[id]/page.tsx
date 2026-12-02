import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import {
  FUSEAU_PAR_DEFAUT,
  LIBELLES_STATUT_RDV,
  formaterDate,
  formaterDateHeure,
  formaterMontant,
  tonaliteStatutRdv,
} from "@/lib/format";
import { Badge } from "@/components/Badge";
import { FicheClientForm } from "./fiche-form";

type LigneRdv = {
  id: string;
  date_heure: string;
  duree_minutes: number;
  statut: string;
  notes: string | null;
  source: string | null;
  services: { nom: string; prix: number } | { nom: string; prix: number }[] | null;
};

export default async function FicheClientPage({ params }: { params: { id: string } }) {
  if (!z.string().uuid().safeParse(params.id).success) notFound();
  const business = await exigerBusiness();
  const fuseau = business.fuseau_horaire || FUSEAU_PAR_DEFAUT;
  const supabase = createClient();

  const [{ data: client }, { data: rdvs }] = await Promise.all([
    supabase
      .from("clients")
      .select("id, nom, telephone, notes, created_at")
      .eq("id", params.id)
      .eq("business_id", business.id)
      .maybeSingle(),
    supabase
      .from("appointments")
      .select("id, date_heure, duree_minutes, statut, notes, source, services(nom, prix)")
      .eq("business_id", business.id)
      .eq("client_id", params.id)
      .order("date_heure", { ascending: false })
      .limit(100),
  ]);
  if (!client) notFound();

  const historique = ((rdvs ?? []) as unknown as LigneRdv[]).map((r) => {
    const service = Array.isArray(r.services) ? r.services[0] : r.services;
    return { ...r, service };
  });
  const maintenant = Date.now();
  const venus = historique.filter((r) => r.statut === "termine");
  const absences = historique.filter((r) => r.statut === "no_show").length;
  const prochain = historique
    .filter((r) => r.statut === "confirme" && new Date(r.date_heure).getTime() > maintenant)
    .at(-1);
  const depense = venus.reduce((total, r) => total + Number(r.service?.prix ?? 0), 0);
  const tauxAbsence = venus.length + absences > 0 ? Math.round((absences / (venus.length + absences)) * 100) : null;
  const whatsapp = client.telephone.replace(/[^\d]/g, "");

  return (
    <div className="dash-detail">
      <Link href="/dashboard/clients" className="dash-back-link">
        ← Tous les clients
      </Link>

      <div className="dash-detail-header">
        <div>
          <h1>{client.nom}</h1>
          <p className="dash-muted mono">{client.telephone}</p>
        </div>
        <div className="dash-detail-actions">
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="dash-btn dash-btn-secondary"
          >
            Écrire sur WhatsApp
          </a>
          <Link href={`/dashboard/agenda?nouveau=1&client=${client.id}`} className="dash-btn">
            + Rendez-vous
          </Link>
        </div>
      </div>

      <div className="dash-stats-grid client-stats">
        <div className="dash-stat-box">
          <span className="dash-stat-label">Visites</span>
          <span className="dash-stat-value">{venus.length}</span>
        </div>
        <div className="dash-stat-box">
          <span className="dash-stat-label">Absences</span>
          <span className="dash-stat-value">
            {absences}
            {tauxAbsence !== null && <span className="client-taux"> ({tauxAbsence} %)</span>}
          </span>
        </div>
        <div className="dash-stat-box">
          <span className="dash-stat-label">Dépensé (estimation)</span>
          <span className="dash-stat-value">{formaterMontant(depense)}</span>
        </div>
        <div className="dash-stat-box">
          <span className="dash-stat-label">Prochain rendez-vous</span>
          <span className="dash-stat-value client-prochain">
            {prochain ? formaterDateHeure(prochain.date_heure, fuseau) : "—"}
          </span>
        </div>
      </div>

      <div className="dash-detail-grid client-grille">
        <section className="dash-card">
          <h2>Fiche</h2>
          <FicheClientForm
            clientId={client.id}
            nom={client.nom}
            telephone={client.telephone}
            notes={client.notes ?? ""}
          />
          <p className="dash-muted client-depuis">Client depuis le {formaterDate(client.created_at, fuseau)}</p>
        </section>

        <section className="dash-card">
          <h2>Historique ({historique.length})</h2>
          {historique.length === 0 ? (
            <p className="dash-muted">Aucun rendez-vous pour le moment.</p>
          ) : (
            <ul className="client-historique">
              {historique.map((r) => (
                <li key={r.id}>
                  <div>
                    <span className="client-historique-date">{formaterDateHeure(r.date_heure, fuseau)}</span>
                    <span className="client-historique-service">
                      {r.service?.nom ?? "Sans prestation précise"} · {r.duree_minutes} min
                      {r.source === "en_ligne" ? " · en ligne" : ""}
                    </span>
                    {r.notes && <span className="client-historique-notes">{r.notes}</span>}
                  </div>
                  <Badge tonalite={tonaliteStatutRdv(r.statut)}>{LIBELLES_STATUT_RDV[r.statut] ?? r.statut}</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
