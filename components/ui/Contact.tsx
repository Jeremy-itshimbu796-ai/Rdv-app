import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/Icons";
import { CONTACT_TONAPP } from "@/lib/contact";
import type { Traducteur } from "@/lib/i18n/traduire";

/** Bloc contact : icônes sociales rondes + numéro bien visible. */
export function Contact({ className = "", t }: { className?: string; t: Traducteur }) {
  return (
    <div className={`contact-social ${className}`.trim()}>
      <div className="contact-social-icones">
        <a
          className="contact-social-icone contact-social-icone-whatsapp"
          href={CONTACT_TONAPP.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("commun.contactWhatsapp")}
        >
          <WhatsAppIcon size={22} />
        </a>
        <a
          className="contact-social-icone"
          href={CONTACT_TONAPP.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("commun.contactInstagram")}
        >
          <InstagramIcon size={20} />
        </a>
        <a
          className="contact-social-icone"
          href={CONTACT_TONAPP.facebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("commun.contactFacebook")}
        >
          <FacebookIcon size={20} />
        </a>
      </div>
      <a className="contact-social-numero" href={`tel:${CONTACT_TONAPP.telephone}`}>
        {CONTACT_TONAPP.telephoneAffiche}
      </a>
    </div>
  );
}
