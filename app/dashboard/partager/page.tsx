import QRCode from "qrcode";
import Image from "next/image";
import { exigerBusiness } from "@/lib/session";
import { ActionsPartage } from "./actions-partage";
import "./partager.css";

/**
 * Affiche à imprimer (vitrine, comptoir) avec un QR code vers la page de réservation,
 * et raccourcis de partage (WhatsApp, statut, copie du lien).
 */
export default async function PartagerPage() {
  const business = await exigerBusiness();
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? "https://tonapp-rdv.vercel.app").replace(/\/$/, "");
  const url = `${base}/${business.slug}`;
  const urlAffichee = url.replace(/^https?:\/\//, "");

  // QR code vectoriel : net à l'impression quelle que soit la taille.
  const qrSvg = await QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    color: { dark: "#14282c", light: "#ffffff" },
  });
  const qrDataUrl = `data:image/svg+xml;base64,${Buffer.from(qrSvg).toString("base64")}`;

  return (
    <div className="partager">
      <div className="dash-page-header partager-entete-ecran">
        <div>
          <h1>Partager ma page</h1>
          <p className="dash-muted">
            Imprimez l&apos;affiche pour votre vitrine ou votre comptoir : vos clients scannent le QR code et réservent
            en 30 secondes.
          </p>
        </div>
      </div>

      <ActionsPartage url={url} nom={business.nom} qrDataUrl={qrDataUrl} slug={business.slug} />

      <section className="affiche" aria-label="Aperçu de l'affiche à imprimer">
        <div className="affiche-haut">
          {business.logo_url ? (
            <Image src={business.logo_url} alt="" width={88} height={88} className="affiche-logo" />
          ) : (
            <span className="affiche-logo affiche-logo-initiale" aria-hidden="true">
              {business.nom.charAt(0).toUpperCase()}
            </span>
          )}
          <h2 className="affiche-nom">{business.nom}</h2>
          {business.adresse && <p className="affiche-adresse">{business.adresse}</p>}
        </div>

        <p className="affiche-accroche">Réservez votre rendez-vous en ligne</p>
        <p className="affiche-sous-titre">24 h/24 · sans compte · confirmation et rappel sur WhatsApp</p>

        {/* Le SVG est généré par la bibliothèque qrcode à partir de notre propre URL. */}
        <div className="affiche-qr" dangerouslySetInnerHTML={{ __html: qrSvg }} />

        <ol className="affiche-etapes">
          <li>Ouvrez l&apos;appareil photo</li>
          <li>Visez le QR code</li>
          <li>Choisissez votre créneau</li>
        </ol>

        <p className="affiche-url mono">{urlAffichee}</p>
        <p className="affiche-pied">Propulsé par TonApp</p>
      </section>
    </div>
  );
}
