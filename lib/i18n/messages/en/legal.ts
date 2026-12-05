import type { DictionnairePartiel } from "../../traduire";
import type { legal as source } from "../fr/legal";

export const legal: DictionnairePartiel<typeof source> = {
  miseAJour: "Last updated: 5 December 2026",
  lienConfidentialite: "Privacy",
  lienConditions: "Terms of use",
  contactTitre: "Contact us",
  contactTexte: "For any question about these pages or your data, or to ask us to delete your account, write to us:",
  confidentialite: {
    titre: "Privacy policy",
    intro:
      "TonApp is an online booking service for independent professionals and businesses (hairdressers, salons, coaches…). This page explains what data we process, why, who it is shared with and how to exercise your rights.",
    s1: {
      titre: "The data we process",
      texte:
        "Registered professionals: name, email address, WhatsApp number, business name, address and location, opening hours, services, team, photos and logo, country, time zone and language. If you sign in with Google, we receive your name, email address and profile picture from Google, nothing else.|Clients of professionals: name, WhatsApp number, bookings, waiting list sign-ups, reviews, and any notes or loyalty information added by the professional.|Technical data: cookies needed for sign-in and language choice, technical security logs.",
    },
    s2: {
      titre: "Why we use it",
      texte:
        "To run the service: create and secure your account, display your booking page, record appointments, send confirmations, reminders and WhatsApp messages, and notify you.|To manage the subscription and its billing, prevent abuse and fraud, and answer your support requests.|We never sell data and we do not run targeted advertising.",
    },
    s3: {
      titre: "Who decides about client data",
      texte:
        "A business’s client data belongs to that business: the professional decides how it is used (reminders, follow-ups, loyalty). TonApp processes it only on their behalf, to provide the service.|If you are a client of a business, you can contact them or us with any request about your data.",
    },
    s4: {
      titre: "Our service providers",
      texte:
        "We use trusted providers, only to run TonApp: Supabase (database and sign-in), Vercel (website hosting), Chariow (subscription payments), Google (Google sign-in and, if the professional turns it on, Google Calendar) and WhatsApp (messages).|These providers may store data outside your country. They may only use it to provide their service to us.",
    },
    s5: {
      titre: "How long we keep data",
      texte:
        "We keep data while the professional’s account is active. When an account is deleted, its data and its clients’ data are erased, except what the law requires us to keep (for example payment information).",
    },
    s6: {
      titre: "Your rights",
      texte:
        "You can ask to access, correct or delete your data, or object to its use. Professionals can correct most information directly in their dashboard.|For any other request, contact us: we reply within a reasonable time, after verifying your identity.",
    },
    s7: {
      titre: "Cookies",
      texte:
        "TonApp only uses necessary cookies: one keeps you signed in and one remembers your language. No advertising cookies and no tracking by other companies.",
    },
    s8: {
      titre: "Security",
      texte:
        "Connections are encrypted (HTTPS), passwords are never stored in plain text and each professional can only access their own business’s data.",
    },
    s9: {
      titre: "Changes",
      texte:
        "We may update this policy. The date at the top of the page shows the latest version; if there is an important change, we let registered professionals know.",
    },
  },
  conditions: {
    titre: "Terms of use",
    intro:
      "These terms apply to the use of TonApp, whether you are a registered professional or a client booking online. By using TonApp, you accept them.",
    s1: {
      titre: "The service",
      texte:
        "TonApp lets professionals offer online booking for their services, manage their calendar and clients, and communicate with them, especially on WhatsApp. Clients can book, reschedule or cancel an appointment without creating an account.",
    },
    s2: {
      titre: "Your account",
      texte:
        "To open a professional space, you must be legally able to enter into an agreement and provide accurate information. You are responsible for what happens with your account: keep your password secret and tell us about any unauthorised access.",
    },
    s3: {
      titre: "Trial and subscription",
      texte:
        "A free trial is offered when you sign up. After that, continued use requires a subscription, paid in advance through our payment provider Chariow, at the prices shown on the website.|Without payment when it is due, the space is suspended: the booking page is no longer available, but your data is kept and everything comes back as soon as you pay. Amounts paid are not refunded, unless the law requires it.",
    },
    s4: {
      titre: "Acceptable use",
      texte:
        "You agree to use TonApp lawfully and honestly: no misleading, illegal or offensive content, no unsolicited messages (spam), no attempt to harm the service or access other people’s data.|WhatsApp messages sent from TonApp must be about appointments and your relationship with your clients.",
    },
    s5: {
      titre: "Your responsibilities towards your clients",
      texte:
        "The professional alone is responsible for their services, prices, opening hours and relationship with their clients. They use their clients’ data in line with the law and our privacy policy.",
    },
    s6: {
      titre: "Your content",
      texte:
        "The texts, photos and logos you publish remain yours. You simply allow us to display and store them to run your page and the service.",
    },
    s7: {
      titre: "Availability",
      texte:
        "We do our best to keep TonApp running at all times, but interruptions can happen (maintenance, provider outage, network). WhatsApp messages also depend on services outside TonApp.",
    },
    s8: {
      titre: "Liability",
      texte:
        "To the extent permitted by law, TonApp is not liable for indirect losses (lost income, missed appointments, disputes between a professional and their client). Our total liability is limited to the amounts paid for the subscription over the last three months.",
    },
    s9: {
      titre: "Suspension and termination",
      texte:
        "You can stop using TonApp at any time and ask us to delete your account. We may suspend an account that does not follow these terms, letting the professional know first except in an emergency.",
    },
    s10: {
      titre: "Changes",
      texte:
        "We may update these terms. The date at the top of the page shows the latest version; if there is an important change, we let registered professionals know. Continuing to use TonApp means you accept the new version.",
    },
  },
};
