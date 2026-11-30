import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { creerClientAdminVerifie } from "@/lib/admin-auth";
import {
  FUSEAU_PAR_DEFAUT,
  LIBELLES_STATUT_PAIEMENT,
  LIBELLES_STATUT_RDV,
  formaterDate,
  formaterDateHeure,
  formaterMontant,
  libelleFormule,
  libelleStatutBusiness,
  tonaliteStatutBusiness,
  tonaliteStatutPaiement,
  tonaliteStatutRdv,
} from "@/lib/format";
import { Badge } from "@/components/Badge";
import { exigerSansErreur } from "@/lib/admin-queries";
import DeleteButton from "./delete-button";
import { BusinessActions } from "./business-actions";

const NB_RDV_AFFICHES = 20;

export default async function DetailBusinessPage({ params }: { params: { id: string } }) {
  const id = z.string().uuid().safeParse(params.id);
  if (!id.success) notFound();

  const { supabase } = await creerClientAdminVerifie();

  const { data: business, error } = await supabase
    .from("businesses")
    .select("id, owner_id, nom, slug, telephone, adresse, fuseau_horaire, plan, trial_ends_at, created_at")
    .eq("id", id.data)
    .maybeSingle();
  if (error) throw new Error("ADMIN_DONNEES_INDISPONIBLES");
  if (!business) notFound();

  const resultats = await Promise.all([
    supabase.from("services").select("id, nom, prix, duree_minutes, actif").eq("business_id", business.id).order("nom"),
    supabase
      .from("appointments")
      .select("id, client_nom, client_telephone, date_heure, statut, services(nom)", { count: "exact" })
      .eq("business_id", business.id)
      .order("date_heure", { ascending: false })
      .limit(NB_RDV_AFFICHES),
    supabase
      .from("subscription_payments")
      .select("id, plan_id, montant, devise, statut, methode_paiement, periode_fin, created_at")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.auth.admin.getUserById(business.owner_id),
  ]);
  exigerSansErreur(resultats);
  const [
    { data: services },
    { data: appointments, count: totalRendezVous },
    { data: payments },
    { data: proprietaire },
  ] = resultats;

  const fuseau: string = business.fuseau_horaire ?? FUSEAU_PAR_DEFAUT;
  const abonnementEnCours = (payments ?? []).find(
    (p) => p.statut === "successful" && p.periode_fin && new Date(p.periode_fin) > new Date(),
  );

  return (
    <div className="dash-detail">
      <div className="dash-detail-header">
        <div>
          <Link href="/admin/businesses" className="dash-back-link">
            ← Retour aux commerces
          </Link>
          <h1>{business.nom}</h1>
          <p className="dash-detail-slug">
            <a href={`/${business.slug}`} target="_blank" rel="noopener noreferrer">
              /{business.slug} ↗
            </a>
          </p>
        </div>
        <div className="dash-detail-actions">
          <Badge tonalite={tonaliteStatutBusiness(business.plan, business.trial_ends_at)}>
            {libelleStatutBusiness(business.plan, business.trial_ends_at)}
          </Badge>
          <BusinessActions businessId={business.id} businessNom={business.nom} plan={business.plan} />
          <DeleteButton businessId={business.id} businessNom={business.nom} />
        </div>
      </div>

      <div className="dash-detail-grid">
        <section className="dash-card">
          <h2>Informations</h2>
          <dl className="dash-dl">
            <dt>Email de connexion</dt>
            <dd>{proprietaire?.user?.email ?? "—"}</dd>
            <dt>Téléphone WhatsApp</dt>
            <dd>{business.telephone ?? "—"}</dd>
            <dt>Adresse</dt>
            <dd>{business.adresse || "—"}</dd>
            <dt>Fuseau horaire</dt>
            <dd>{fuseau}</dd>
            <dt>Inscrit le</dt>
            <dd>{formaterDate(business.created_at, fuseau)}</dd>
            <dt>Fin d&apos;essai</dt>
            <dd>{formaterDate(business.trial_ends_at, fuseau)}</dd>
            <dt>Abonnement en cours</dt>
            <dd>
              {abonnementEnCours
                ? `${libelleFormule(abonnementEnCours.plan_id)} jusqu'au ${formaterDate(abonnementEnCours.periode_fin, fuseau)}`
                : "Aucun"}
            </dd>
          </dl>
        </section>

        <section className="dash-card">
          <h2>Services ({services?.length ?? 0})</h2>
          {services?.length ? (
            <ul className="dash-list">
              {services.map((s) => (
                <li key={s.id}>
                  <span>
                    {s.nom}
                    {!s.actif && <span className="dash-list-meta"> · masqué</span>}
                  </span>
                  <span className="dash-list-meta">
                    {formaterMontant(s.prix)} · {s.duree_minutes} min
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="dash-muted">Aucun service configuré.</p>
          )}
        </section>

        <section className="dash-card dash-card-wide">
          <h2>
            Derniers rendez-vous ({Math.min(appointments?.length ?? 0, NB_RDV_AFFICHES)} sur {totalRendezVous ?? 0})
          </h2>
          {appointments?.length ? (
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th scope="col">Client</th>
                    <th scope="col">Téléphone</th>
                    <th scope="col">Service</th>
                    <th scope="col">Date et heure</th>
                    <th scope="col">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => {
                    const relation = a.services as { nom: string } | { nom: string }[] | null;
                    const service = Array.isArray(relation) ? relation[0]?.nom : relation?.nom;
                    return (
                      <tr key={a.id}>
                        <td data-label="Client">{a.client_nom}</td>
                        <td data-label="Téléphone" className="mono">
                          {a.client_telephone}
                        </td>
                        <td data-label="Service">{service ?? "—"}</td>
                        <td data-label="Date et heure">{formaterDateHeure(a.date_heure, fuseau)}</td>
                        <td data-label="Statut">
                          <Badge tonalite={tonaliteStatutRdv(a.statut)}>
                            {LIBELLES_STATUT_RDV[a.statut] ?? a.statut}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="dash-muted">Aucun rendez-vous.</p>
          )}
        </section>

        <section className="dash-card dash-card-wide">
          <h2>Historique des paiements ({payments?.length ?? 0})</h2>
          {payments?.length ? (
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Formule</th>
                    <th scope="col">Montant</th>
                    <th scope="col">Méthode</th>
                    <th scope="col">Statut</th>
                    <th scope="col">Fin de période</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td data-label="Date">{formaterDate(p.created_at, fuseau)}</td>
                      <td data-label="Formule">{libelleFormule(p.plan_id)}</td>
                      <td data-label="Montant" className="mono">
                        {formaterMontant(p.montant, p.devise)}
                      </td>
                      <td data-label="Méthode">{p.methode_paiement ?? "—"}</td>
                      <td data-label="Statut">
                        <Badge tonalite={tonaliteStatutPaiement(p.statut)}>
                          {LIBELLES_STATUT_PAIEMENT[p.statut] ?? p.statut}
                        </Badge>
                      </td>
                      <td data-label="Fin de période">{formaterDate(p.periode_fin, fuseau)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="dash-muted">Aucun paiement enregistré.</p>
          )}
        </section>
      </div>
    </div>
  );
}
