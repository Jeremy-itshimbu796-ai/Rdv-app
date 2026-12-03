/**
 * Aperçus fidèles de l'application, à placer dans <Telephone>.
 * Les textes reprennent les vrais messages envoyés par TonApp, dans la langue affichée (`t`).
 */
import type { Traducteur } from "@/lib/i18n/traduire";
import { enListe } from "@/lib/i18n/traduire";

export function ApercuWhatsApp({
  t,
  commerce = t("apercu.exempleCommerce"),
  client = "Grâce",
  service = t("apercu.exempleService"),
  quand = t("apercu.demain10h"),
  heure = "18:02",
  reponse = t("apercu.reponse"),
}: {
  t: Traducteur;
  commerce?: string;
  client?: string;
  service?: string;
  quand?: string;
  heure?: string;
  /** Réponse du client ; null pour ne montrer que le message de TonApp. */
  reponse?: string | null;
}) {
  return (
    <div className="apercu-wa">
      <div className="apercu-wa-entete">
        <span className="apercu-wa-avatar">{commerce.charAt(0)}</span>
        <span>
          <span className="apercu-wa-nom">{commerce}</span>
          <br />
          <span className="apercu-wa-statut">{t("apercu.comptePro")}</span>
        </span>
      </div>
      <div className="apercu-wa-fil">
        <div className="apercu-wa-bulle">
          {t("apercu.rappel", { client: client ? ` ${client}` : "", service, quand })}
          <br />
          <span className="apercu-wa-lien">{t("apercu.gerer")}</span>
          <span className="apercu-wa-heure">{heure}</span>
        </div>
        {reponse && (
          <div className="apercu-wa-bulle apercu-wa-bulle-moi">
            {reponse}
            <span className="apercu-wa-heure">{heure}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ApercuReservation({
  t,
  commerce = t("apercu.exempleCommerce"),
  service = `${t("apercu.exempleService")} · 2 h`,
}: {
  t: Traducteur;
  commerce?: string;
  service?: string;
}) {
  const creneaux = ["09:00", "10:00", "11:30", "14:00", "15:30", "17:00"];
  return (
    <div className="apercu-ecran">
      <h4>{commerce}</h4>
      <div className="apercu-ligne">
        <span>
          <strong>{service}</strong>
          <span>15 $</span>
        </span>
      </div>
      <span style={{ fontWeight: 600 }}>{t("apercu.creneauxLibres")}</span>
      <div className="apercu-creneaux">
        {creneaux.map((c) => (
          <span key={c} className={`apercu-creneau ${c === "10:00" ? "apercu-creneau-actif" : ""}`}>
            {c}
          </span>
        ))}
      </div>
      <span className="apercu-bouton">{t("apercu.confirmer")}</span>
    </div>
  );
}

export function ApercuAgenda({ t }: { t: Traducteur }) {
  const [tresses, coupe, manucure] = enListe(t("apercu.servicesAgenda"));
  const rdv = [
    { heure: "09:00", client: "Grâce M.", service: tresses },
    { heure: "10:30", client: "Patrick K.", service: coupe },
    { heure: "14:00", client: "Divine T.", service: manucure },
  ];
  return (
    <div className="apercu-ecran">
      <h4>{t("apercu.aujourdhui")}</h4>
      {rdv.map((r) => (
        <div key={r.heure} className="apercu-ligne">
          <span>
            <strong>{r.client}</strong>
            <span>{r.service}</span>
          </span>
          <span className="apercu-heure">{r.heure}</span>
        </div>
      ))}
    </div>
  );
}
