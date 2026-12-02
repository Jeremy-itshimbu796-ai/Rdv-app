/**
 * Aperçus fidèles de l'application, à placer dans <Telephone>.
 * Les textes reprennent les vrais messages envoyés par TonApp.
 */

export function ApercuWhatsApp({
  commerce = "Salon Élégance",
  client = "Grâce",
  service = "Tresses africaines",
  quand = "demain à 10h00",
  heure = "18:02",
  reponse = "Merci, je serai là 🙏",
}: {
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
          <span className="apercu-wa-statut">Compte professionnel</span>
        </span>
      </div>
      <div className="apercu-wa-fil">
        <div className="apercu-wa-bulle">
          Bonjour{client ? ` ${client}` : ""} 👋 Rappel : votre rendez-vous « {service} » est {quand}.
          <br />
          <span className="apercu-wa-lien">Gérer mon rendez-vous</span>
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
  commerce = "Salon Élégance",
  service = "Tresses africaines · 2 h",
}: {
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
          <span>15 000 FC</span>
        </span>
      </div>
      <span style={{ fontWeight: 600 }}>Jeudi 14 · créneaux libres</span>
      <div className="apercu-creneaux">
        {creneaux.map((c) => (
          <span key={c} className={`apercu-creneau ${c === "10:00" ? "apercu-creneau-actif" : ""}`}>
            {c}
          </span>
        ))}
      </div>
      <span className="apercu-bouton">Confirmer le rendez-vous</span>
    </div>
  );
}

export function ApercuAgenda() {
  const rdv = [
    { heure: "09:00", client: "Grâce M.", service: "Tresses" },
    { heure: "10:30", client: "Patrick K.", service: "Coupe homme" },
    { heure: "14:00", client: "Divine T.", service: "Manucure" },
  ];
  return (
    <div className="apercu-ecran">
      <h4>Aujourd&apos;hui</h4>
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
