import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
import { exigerBusiness } from "@/lib/session";
import { FUSEAU_PAR_DEFAUT, formaterDate } from "@/lib/format";
import { localeIntl } from "@/lib/i18n/config";
import { obtenirLangue, obtenirTraducteur } from "@/lib/i18n/serveur";
import { pluriel } from "@/lib/i18n/traduire";
import { estARelancer, etatFidelite } from "@/lib/fidelite";
import { BoutonRelancer } from "../boutons-fidelite";

type Suivi = { venus: number; dernier: string | null; prochain: string | null };
type Fiche = {
  id: string;
  nom: string;
  telephone: string;
  relance_le?: string | null;
  recompenses_utilisees?: number;
};

const MAX_AFFICHES = 100;

/**
 * Clients à relancer : déjà venus, rien de prévu, pas revenus depuis le délai choisi
 * (Paramètres > Fidélité). Un message WhatsApp prêt les invite à reprendre rendez-vous.
 */
export default async function RelancesPage() {
  const business = await exigerBusiness();
  const langue = obtenirLangue();
  const t = obtenirTraducteur(langue);
  const locale = localeIntl(langue);
  const fuseau = business.fuseau_horaire || FUSEAU_PAR_DEFAUT;
  const jours = business.relance_jours ?? 60;
  const supabase = createClient();

  const { data: rdvs } = await supabase
    .from("appointments")
    .select("client_id, date_heure, statut")
    .eq("business_id", business.id)
    .in("statut", ["termine", "confirme"])
    .not("client_id", "is", null)
    .order("date_heure", { ascending: false })
    .limit(10000);

  const maintenant = Date.now();
  const suivis = new Map<string, Suivi>();
  for (const r of rdvs ?? []) {
    const s = suivis.get(r.client_id) ?? { venus: 0, dernier: null, prochain: null };
    const heure = new Date(r.date_heure).getTime();
    if (r.statut === "termine") {
      s.venus++;
      if (heure <= maintenant && (!s.dernier || r.date_heure > s.dernier)) s.dernier = r.date_heure;
    } else if (heure > maintenant) {
      s.prochain = r.date_heure;
    }
    suivis.set(r.client_id, s);
  }
  const candidats = Array.from(suivis.entries())
    .filter(([, s]) => estARelancer(s.dernier, s.prochain, jours, maintenant))
    .sort(([, a], [, b]) => (a.dernier ?? "").localeCompare(b.dernier ?? ""))
    .reverse()
    .slice(0, MAX_AFFICHES * 3);

  // Fiches clients ; sans la migration 202612080001, on relit sans les colonnes de suivi.
  const ids = candidats.map(([id]) => id);
  let fiches: Fiche[] = [];
  if (ids.length) {
    const complet = await supabase
      .from("clients")
      .select("id, nom, telephone, relance_le, recompenses_utilisees")
      .eq("business_id", business.id)
      .in("id", ids);
    if (complet.error) {
      const simple = await supabase
        .from("clients")
        .select("id, nom, telephone")
        .eq("business_id", business.id)
        .in("id", ids);
      fiches = (simple.data ?? []) as Fiche[];
    } else {
      fiches = (complet.data ?? []) as Fiche[];
    }
  }
  const parId = new Map(fiches.map((f) => [f.id, f]));

  // Pas encore relancés depuis leur dernière visite d'abord, puis les plus récemment partis.
  const lignes = candidats
    .map(([id, s]) => ({ fiche: parId.get(id), suivi: s }))
    .filter((l): l is { fiche: Fiche; suivi: Suivi } => Boolean(l.fiche))
    .map((l) => ({
      ...l,
      relance: Boolean(l.fiche.relance_le && l.suivi.dernier && l.fiche.relance_le > l.suivi.dernier),
    }))
    .sort((a, b) => Number(a.relance) - Number(b.relance))
    .slice(0, MAX_AFFICHES);

  const base = (process.env.NEXT_PUBLIC_APP_URL ?? "https://tonapp-rdv.vercel.app").replace(/\/$/, "");
  const lienPage = `${base}/${business.slug}`;
  const recompense = business.fidelite_recompense || t("fidelite.recompenseDefaut");

  return (
    <div className="relances">
      <Link href="/dashboard/clients" className="dash-back-link">
        {t("clients.fiche.tous")}
      </Link>
      <div className="dash-page-header">
        <div>
          <h1>{t("fidelite.relance.titre")}</h1>
          <p className="dash-muted">{pluriel(t, "fidelite.relance.intro", jours)}</p>
        </div>
        <Link href="/dashboard/parametres" className="dash-btn dash-btn-secondary">
          {t("fidelite.relance.reglages")}
        </Link>
      </div>

      {lignes.length === 0 ? (
        <div className="dash-empty">{t("fidelite.relance.vide")}</div>
      ) : (
        <ul className="relances-liste dash-card">
          {lignes.map(({ fiche, suivi, relance }) => {
            const prenom = fiche.nom.trim().split(/\s+/)[0];
            let message = t("fidelite.relance.message", { prenom, commerce: business.nom, lien: lienPage });
            if (business.fidelite_active) {
              const etat = etatFidelite(suivi.venus, business.fidelite_seuil ?? 10, fiche.recompenses_utilisees ?? 0);
              if (etat.disponibles > 0) message += ` ${t("fidelite.relance.messageGagnee", { recompense })}`;
              else if (etat.progression > 0)
                message += ` ${pluriel(t, "fidelite.relance.messageCarte", etat.restantes, { recompense })}`;
            }
            const lienWhatsapp = `https://wa.me/${fiche.telephone.replace(/[^\d]/g, "")}?text=${encodeURIComponent(message)}`;
            const absenceJours = Math.floor((maintenant - new Date(suivi.dernier ?? 0).getTime()) / 86_400_000);
            return (
              <li key={fiche.id} className={relance ? "relance-faite" : undefined}>
                <div className="relance-client">
                  <Link href={`/dashboard/clients/${fiche.id}`} className="dash-strong-link">
                    {fiche.nom}
                  </Link>
                  <span className="mono">{fiche.telephone}</span>
                  <span className="dash-muted">
                    {t("fidelite.relance.derniereVisite", { date: formaterDate(suivi.dernier, fuseau, locale) })} ·{" "}
                    {pluriel(t, "fidelite.relance.ilYa", absenceJours)}
                  </span>
                  {relance && fiche.relance_le && (
                    <span className="relance-statut">
                      {t("fidelite.relance.relanceLe", { date: formaterDate(fiche.relance_le, fuseau, locale) })}
                    </span>
                  )}
                </div>
                <BoutonRelancer clientId={fiche.id} lienWhatsapp={lienWhatsapp} dejaRelance={relance} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
