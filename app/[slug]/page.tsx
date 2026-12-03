import { createClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import Image from "next/image";
import FormulaireReservation from "./formulaire-reservation";
import { MapPinIcon } from "@/components/Icons";
import { AvisPublics, type ResumeAvis } from "./avis-publics";
import { CommentVenir } from "@/components/CommentVenir";
import { Pill } from "@/components/ui";
import { SelecteurLangue } from "@/components/i18n/SelecteurLangue";
import "./booking.css";
import { obtenirLangue, obtenirTraducteur } from "@/lib/i18n/serveur";
import { localeIntl } from "@/lib/i18n/config";

// URL publique : tonapp.com/nom-du-commerce
// C'est ICI que le client final choisit un service, un créneau,
// et confirme son rendez-vous (pas besoin de compte).

export default async function BookingPage({ params }: { params: { slug: string } }) {
  const supabase = createClient();

  const { data: businesses, error: businessError } = await supabase.rpc("obtenir_business_public", {
    p_slug: params.slug,
  });
  const business = businesses?.[0];

  if (businessError || !business) notFound();

  const [{ data: services, error: servicesError }, { data: avis }] = await Promise.all([
    supabase.rpc("lister_services_publics", { p_slug: params.slug }),
    // Sans la migration phase 2, la RPC n'existe pas : la page s'affiche simplement sans avis.
    supabase.rpc("obtenir_avis_publics", { p_slug: params.slug }),
  ]);
  const resumeAvis = ((avis as ResumeAvis[] | null)?.[0] ?? null) as ResumeAvis | null;

  if (servicesError) notFound();
  const langue = obtenirLangue();
  const t = obtenirTraducteur(langue);

  return (
    <main className="booking-page">
      {business.banniere_url && (
        <div className="booking-banniere">
          <Image
            src={business.banniere_url}
            alt={t("reservation.banniere", { nom: business.nom })}
            fill
            sizes="100vw"
            priority
            style={{ objectFit: "cover" }}
          />
          <div className="booking-banniere-overlay" aria-hidden="true" />
        </div>
      )}

      <div className="booking-header-shell">
        <div className={`booking-header ${business.banniere_url ? "booking-header-with-banniere" : ""}`}>
          <div className="booking-identity">
            {business.logo_url ? (
              <Image
                src={business.logo_url}
                alt={t("reservation.logo", { nom: business.nom })}
                width={72}
                height={72}
                className="booking-logo"
              />
            ) : (
              <div className="booking-logo-fallback" aria-hidden="true">
                {business.nom.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <Pill teinte="blanc" className="booking-pill">
            {t("reservation.enLigneSansCompte")}
          </Pill>
          <h1>{business.nom}</h1>
          {(business.commune || business.ville || business.adresse) && (
            <a href="#comment-venir-titre" className="booking-adresse">
              <MapPinIcon size={14} />
              {[business.commune, business.ville].filter(Boolean).join(", ") || business.adresse}
            </a>
          )}
          {business.description && <p>{business.description}</p>}
          {resumeAvis && Number(resumeAvis.total) > 0 && (
            <a href="#avis" className="booking-note">
              <span aria-hidden="true">★</span> {Number(resumeAvis.moyenne).toLocaleString(localeIntl(langue))}
              <span className="booking-note-total"> · {t("reservation.avisCount", { total: resumeAvis.total })}</span>
            </a>
          )}
        </div>
      </div>

      <FormulaireReservation
        slug={params.slug}
        commerce={business.nom}
        pays={(business as { pays?: string }).pays ?? "CD"}
        services={services ?? []}
      />

      <div className="booking-shell">
        <CommentVenir
          infos={{
            nom: business.nom,
            telephone: business.telephone,
            adresse: business.adresse,
            commune: business.commune,
            ville: business.ville,
            indications: business.indications,
            latitude: business.latitude,
            longitude: business.longitude,
            photoDevanture: business.photo_devanture_url,
          }}
        />
      </div>

      {resumeAvis && Number(resumeAvis.total) > 0 && <AvisPublics resume={resumeAvis} />}

      <div className="booking-langue">
        <SelecteurLangue />
      </div>
    </main>
  );
}
