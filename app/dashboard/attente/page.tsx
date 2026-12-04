import "./attente.css";
import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { FUSEAU_PAR_DEFAUT } from "@/lib/format";
import { formaterJour, jourLocal } from "@/lib/fuseau";
import { localeIntl } from "@/lib/i18n/config";
import { obtenirLangue, obtenirTraducteur } from "@/lib/i18n/serveur";
import { pluriel } from "@/lib/i18n/traduire";
import { BoutonPrevenir, BoutonsStatut } from "./boutons";

type Inscription = {
  id: string;
  jour: string;
  client_nom: string;
  client_telephone: string;
  statut: "en_attente" | "prevenu";
  prevenu_le: string | null;
  created_at: string;
  service_id: string | null;
  services: { nom: string } | { nom: string }[] | null;
  collaborateurs: { nom: string } | { nom: string }[] | null;
};

const nomDe = (r: { nom: string } | { nom: string }[] | null) => (Array.isArray(r) ? r[0]?.nom : r?.nom) ?? null;

/**
 * Liste d'attente : clients inscrits sur un jour complet, regroupés par jour.
 * Pour chaque jour, TonApp vérifie s'il reste maintenant des créneaux libres (annulation, déplacement)
 * et propose de prévenir les clients sur WhatsApp avec le lien de réservation.
 */
export default async function ListeAttentePage() {
  const business = await exigerBusiness();
  const langue = obtenirLangue();
  const t = obtenirTraducteur(langue);
  const locale = localeIntl(langue);
  const fuseau = business.fuseau_horaire || FUSEAU_PAR_DEFAUT;
  const aujourdhui = jourLocal(new Date(), fuseau);
  const supabase = createClient();

  const { data, error } = await supabase
    .from("liste_attente")
    .select(
      "id, jour, client_nom, client_telephone, statut, prevenu_le, created_at, service_id, services(nom), collaborateurs(nom)",
    )
    .eq("business_id", business.id)
    .in("statut", ["en_attente", "prevenu"])
    .gte("jour", aujourdhui)
    .order("jour")
    .order("created_at")
    .limit(200);

  // Migration 202612070001 pas encore exécutée : la page s'affiche vide plutôt que de planter.
  const inscriptions = (error ? [] : (data ?? [])) as unknown as Inscription[];

  // Places libres actuelles, par jour et par prestation demandée (créneaux publics du jour).
  const paires = Array.from(new Set(inscriptions.filter((i) => i.service_id).map((i) => `${i.jour}|${i.service_id}`)));
  const places = new Map<string, number>();
  await Promise.all(
    paires.slice(0, 20).map(async (paire) => {
      const [jour, serviceId] = paire.split("|");
      const { data: creneaux } = await supabase.rpc("lister_creneaux_publics", {
        p_slug: business.slug,
        p_service_id: serviceId,
        p_date: jour,
      });
      const libres = ((creneaux ?? []) as { disponible: boolean }[]).filter((c) => c.disponible).length;
      places.set(paire, libres);
    }),
  );

  const base = (process.env.NEXT_PUBLIC_APP_URL ?? "https://tonapp-rdv.vercel.app").replace(/\/$/, "");
  const lienPage = `${base}/${business.slug}`;
  const parJour = new Map<string, Inscription[]>();
  for (const i of inscriptions) parJour.set(i.jour, [...(parJour.get(i.jour) ?? []), i]);

  return (
    <div className="attente">
      <div className="dash-page-header">
        <div>
          <h1>{t("attente.pro.titre")}</h1>
          <p className="dash-muted">{t("attente.pro.intro")}</p>
        </div>
      </div>

      {inscriptions.length === 0 ? (
        <div className="dash-empty">{t("attente.pro.vide")}</div>
      ) : (
        Array.from(parJour.entries()).map(([jour, liste]) => {
          const libresJour = Math.max(
            0,
            ...liste.map((i) => (i.service_id ? (places.get(`${i.jour}|${i.service_id}`) ?? 0) : 0)),
          );
          const libelleJour = formaterJour(jour, { weekday: "long", day: "numeric", month: "long" }, locale);
          return (
            <section key={jour} className="attente-jour dash-card" aria-label={libelleJour}>
              <div className="attente-jour-entete">
                <h2>{libelleJour}</h2>
                {libresJour > 0 ? (
                  <span className="dash-badge dash-badge-confirme">
                    {pluriel(t, "attente.pro.placesLibres", libresJour)}
                  </span>
                ) : (
                  <span className="dash-badge dash-badge-termine">{t("attente.pro.complet")}</span>
                )}
              </div>
              <ul className="attente-liste">
                {liste.map((i) => {
                  const prenom = i.client_nom.trim().split(/\s+/)[0];
                  const message = t("attente.pro.message", {
                    prenom,
                    commerce: business.nom,
                    jour: libelleJour,
                    lien: lienPage,
                  });
                  const lienWhatsapp = `https://wa.me/${i.client_telephone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(message)}`;
                  const service = nomDe(i.services);
                  const avec = nomDe(i.collaborateurs);
                  return (
                    <li key={i.id} className={i.statut === "prevenu" ? "attente-prevenu" : undefined}>
                      <div className="attente-client">
                        <strong>{i.client_nom}</strong>
                        <span className="mono">{i.client_telephone}</span>
                        <span className="dash-muted">
                          {service ?? t("agenda.form.sansPrestation")}
                          {avec ? ` · ${t("agenda.blocAvec", { nom: avec }).replace(/^,\s*/, "")}` : ""}
                        </span>
                        {i.statut === "prevenu" && i.prevenu_le && (
                          <span className="attente-statut">
                            {t("attente.pro.prevenuLe", {
                              date: new Intl.DateTimeFormat(locale, {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                                timeZone: fuseau,
                              }).format(new Date(i.prevenu_le)),
                            })}
                          </span>
                        )}
                      </div>
                      <div className="attente-actions">
                        <BoutonPrevenir id={i.id} lienWhatsapp={lienWhatsapp} dejaPrevenu={i.statut === "prevenu"} />
                        <BoutonsStatut id={i.id} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
