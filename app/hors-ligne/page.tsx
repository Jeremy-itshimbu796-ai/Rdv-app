import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hors ligne — TonApp",
  robots: { index: false },
};

/** Page servie par le service worker quand une page n'est pas disponible sans réseau. */
export default function HorsLignePage() {
  return (
    <main className="not-found-shell">
      <span className="eyebrow">Hors ligne</span>
      <h1>Pas de connexion Internet.</h1>
      <p>
        Vos rendez-vous et vos réglages ne sont pas enregistrés sur ce téléphone, pour protéger vos données.
        Reconnectez-vous au réseau puis rechargez la page.
      </p>
      <a href="" className="not-found-link">
        Réessayer
      </a>
    </main>
  );
}
