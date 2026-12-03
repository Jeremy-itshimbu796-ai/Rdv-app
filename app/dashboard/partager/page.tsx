import QRCode from "qrcode";
import Image from "next/image";
import { exigerBusiness } from "@/lib/session";
import { ActionsPartage } from "./actions-partage";
import "./partager.css";
import { obtenirTraducteur } from "@/lib/i18n/serveur";
import { enListe } from "@/lib/i18n/traduire";

/**
 * Affiche à imprimer (vitrine, comptoir) avec un QR code vers la page de réservation,
 * et raccourcis de partage (WhatsApp, statut, copie du lien).
 */
export default async function PartagerPage() {
  const t = obtenirTraducteur();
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
          <h1>{t("partager.titre")}</h1>
          <p className="dash-muted">{t("partager.intro")}</p>
        </div>
      </div>

      <ActionsPartage url={url} nom={business.nom} qrDataUrl={qrDataUrl} slug={business.slug} />

      <section className="affiche" aria-label={t("partager.apercu")}>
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

        <p className="affiche-accroche">{t("partager.accroche")}</p>
        <p className="affiche-sous-titre">{t("partager.sousTitre")}</p>

        {/* Le SVG est généré par la bibliothèque qrcode à partir de notre propre URL. */}
        <div
          className="affiche-qr"
          data-etiquette={t("partager.scannez")}
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />

        <ol className="affiche-etapes">
          {enListe(t("partager.etapes")).map((etape) => (
            <li key={etape}>{etape}</li>
          ))}
        </ol>

        <p className="affiche-url mono">{urlAffichee}</p>
        <p className="affiche-pied">{t("partager.propulse")}</p>
      </section>
    </div>
  );
}
