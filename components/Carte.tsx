"use client";

import { useEffect, useRef } from "react";
import type { Map as CarteLeaflet, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";

export type PointCarte = { latitude: number; longitude: number };

/** Centre par défaut si rien d'autre n'est fourni : Lubumbashi. */
const CENTRE_DEFAUT: PointCarte = { latitude: -11.6647, longitude: 27.4794 };

/**
 * Carte OpenStreetMap (Leaflet), chargée uniquement dans le navigateur.
 * - Lecture seule : affiche le commerce.
 * - Modifiable (onChange) : toucher la carte ou déplacer le repère change la position.
 */
export default function Carte({
  position,
  onChange,
  hauteur = 260,
  zoom = 16,
  libelle,
  centreDefaut = CENTRE_DEFAUT,
}: {
  position: PointCarte | null;
  onChange?: (p: PointCarte) => void;
  hauteur?: number;
  zoom?: number;
  libelle: string;
  /** Centre affiché quand aucune position n'est encore placée (ex. ville principale du pays). */
  centreDefaut?: PointCarte;
}) {
  const conteneurRef = useRef<HTMLDivElement>(null);
  const carteRef = useRef<CarteLeaflet | null>(null);
  const repereRef = useRef<Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // Création de la carte (une seule fois).
  useEffect(() => {
    let annule = false;
    (async () => {
      const L = await import("leaflet");
      if (annule || !conteneurRef.current || carteRef.current) return;

      const depart = position ?? centreDefaut;
      const carte = L.map(conteneurRef.current, {
        center: [depart.latitude, depart.longitude],
        zoom: position ? zoom : 12,
        scrollWheelZoom: false,
        attributionControl: true,
      });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(carte);

      // Repère en CSS (pas d'image externe à charger).
      const icone = L.divIcon({
        className: "carte-repere",
        html: '<span class="carte-repere-pointe"></span>',
        iconSize: [30, 40],
        iconAnchor: [15, 40],
      });
      const placer = (p: PointCarte) => {
        if (repereRef.current) {
          repereRef.current.setLatLng([p.latitude, p.longitude]);
          return;
        }
        const repere = L.marker([p.latitude, p.longitude], {
          icon: icone,
          draggable: Boolean(onChangeRef.current),
          keyboard: false,
        }).addTo(carte);
        repere.on("dragend", () => {
          const { lat, lng } = repere.getLatLng();
          onChangeRef.current?.({ latitude: lat, longitude: lng });
        });
        repereRef.current = repere;
      };
      if (position) placer(position);

      if (onChangeRef.current) {
        carte.on("click", (e) => {
          const p = { latitude: e.latlng.lat, longitude: e.latlng.lng };
          placer(p);
          onChangeRef.current?.(p);
        });
      }
      carteRef.current = carte;
      // Recalcule la taille si la carte est affichée dans un onglet ou une modale.
      window.setTimeout(() => carte.invalidateSize(), 200);
    })();
    return () => {
      annule = true;
      carteRef.current?.remove();
      carteRef.current = null;
      repereRef.current = null;
    };
    // La carte est créée une seule fois ; les changements de position sont suivis ci-dessous.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pays changé alors qu'aucune position n'est placée : la carte se recentre sur ce pays.
  useEffect(() => {
    if (position || !carteRef.current) return;
    carteRef.current.setView([centreDefaut.latitude, centreDefaut.longitude], 12);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centreDefaut.latitude, centreDefaut.longitude]);

  // Position modifiée depuis l'extérieur (bouton « Utiliser ma position »).
  useEffect(() => {
    const carte = carteRef.current;
    if (!carte || !position) return;
    (async () => {
      const L = await import("leaflet");
      if (!repereRef.current) {
        const icone = L.divIcon({
          className: "carte-repere",
          html: '<span class="carte-repere-pointe"></span>',
          iconSize: [30, 40],
          iconAnchor: [15, 40],
        });
        const repere = L.marker([position.latitude, position.longitude], {
          icon: icone,
          draggable: Boolean(onChangeRef.current),
          keyboard: false,
        }).addTo(carte);
        repere.on("dragend", () => {
          const { lat, lng } = repere.getLatLng();
          onChangeRef.current?.({ latitude: lat, longitude: lng });
        });
        repereRef.current = repere;
      } else {
        repereRef.current.setLatLng([position.latitude, position.longitude]);
      }
      carte.setView([position.latitude, position.longitude], Math.max(carte.getZoom(), zoom));
    })();
  }, [position, zoom]);

  return <div ref={conteneurRef} className="carte" style={{ blockSize: hauteur }} role="img" aria-label={libelle} />;
}
