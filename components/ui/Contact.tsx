import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "@/components/Icons";
import { CONTACT_TONAPP } from "@/lib/contact";

/** Bloc contact : icônes sociales rondes + numéro bien visible. */
export function Contact({ className = "" }: { className?: string }) {
  return (
    <div className={`contact-social ${className}`.trim()}>
      <div className="contact-social-icones">
        <a
          className="contact-social-icone contact-social-icone-whatsapp"
          href={CONTACT_TONAPP.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Écrire à TonApp sur WhatsApp"
        >
          <WhatsAppIcon size={22} />
        </a>
        <a
          className="contact-social-icone"
          href={CONTACT_TONAPP.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="TonApp sur Instagram"
        >
          <InstagramIcon size={20} />
        </a>
        <a
          className="contact-social-icone"
          href={CONTACT_TONAPP.facebook}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="TonApp sur Facebook"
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
