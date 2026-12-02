"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { MapPinIcon } from "@/components/Icons";
import {
  codePlus,
  lienItineraireGoogle,
  lienPosition,
  lienRechercheAdresse,
  lienWaze,
  positionValide,
} from "@/lib/localisation";

const Carte = dynamic(() => import("@/components/Carte"), {
  ssr: false,
  loading: () => <div className="carte carte-chargement" style={{ blockSize: 220 }} aria-hidden="true" />,
});

export type InfosLocalisation = {
  nom: string;
  telephone?: string | null;
  adresse?: string | null;
  commune?: string | null;
  ville?: string | null;
  indications?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  photoDevanture?: string | null;
};

/**
 * Bloc « Comment venir » : itinéraire (Google Maps, Waze), partage de la position sur WhatsApp,
 * repères, photo de la devanture, appel. Fonctionne même sans position GPS (recherche par adresse).
 */
export function CommentVenir({ infos, compact = false }: { infos: InfosLocalisation; compact?: boolean }) {
  const position = positionValide(infos) ? { latitude: infos.latitude!, longitude: infos.longitude! } : null;
  const lieu = [infos.commune, infos.ville].filter(Boolean).join(", ");
  const rechercheAdresse = position
    ? null
    : lienRechercheAdresse([infos.nom, infos.adresse, infos.commune, infos.ville]);
  const itineraire = position ? lienItineraireGoogle(position) : rechercheAdresse;
  const telephone = infos.telephone?.replace(/[^\d+]/g, "");

  if (!itineraire && !infos.indications && !infos.photoDevanture) return null;

  const texteWhatsapp = [
    infos.nom,
    infos.adresse,
    lieu,
    infos.indications,
    position ? lienPosition(position) : rechercheAdresse,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <section
      className={`comment-venir ${compact ? "comment-venir-compact" : ""}`}
      aria-labelledby="comment-venir-titre"
    >
      <h2 id="comment-venir-titre">Comment venir</h2>

      {(infos.adresse || lieu) && (
        <p className="comment-venir-adresse">
          <MapPinIcon size={16} />
          <span>
            {infos.adresse}
            {infos.adresse && lieu ? " — " : ""}
            {lieu}
          </span>
        </p>
      )}
      {infos.indications && <p className="comment-venir-indications">{infos.indications}</p>}

      {!compact && position && (
        <Carte position={position} hauteur={220} zoom={16} libelle={`Carte : emplacement de ${infos.nom}`} />
      )}

      <div className="comment-venir-boutons">
        {itineraire && (
          <a
            className="btn-confirmer comment-venir-principal"
            href={itineraire}
            target="_blank"
            rel="noopener noreferrer"
          >
            Itinéraire
          </a>
        )}
        {position && (
          <a className="comment-venir-secondaire" href={lienWaze(position)} target="_blank" rel="noopener noreferrer">
            Waze
          </a>
        )}
        <a
          className="comment-venir-secondaire"
          href={`https://wa.me/?text=${encodeURIComponent(texteWhatsapp)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Envoyer sur WhatsApp
        </a>
        {telephone && (
          <a className="comment-venir-secondaire" href={`tel:${telephone}`}>
            Appeler
          </a>
        )}
      </div>

      {position && (
        <p className="comment-venir-code">
          Code Plus (à taper dans Google Maps) :{" "}
          <strong className="mono">{codePlus(position.latitude, position.longitude)}</strong>
        </p>
      )}

      {!compact && infos.photoDevanture && (
        <figure className="comment-venir-photo">
          <Image
            src={infos.photoDevanture}
            alt={`Devanture de ${infos.nom}`}
            width={640}
            height={400}
            sizes="(max-width: 640px) 100vw, 560px"
          />
          <figcaption>L&apos;entrée, vue depuis la rue</figcaption>
        </figure>
      )}
    </section>
  );
}
