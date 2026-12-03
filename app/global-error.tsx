"use client";

// Dernier recours : remplace le layout racine si celui-ci plante. Styles en ligne volontairement.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0, background: "#f8f2e4", color: "#14282c", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 480, margin: "15vh auto", padding: "0 16px", textAlign: "center" }}>
          {/* Le système de langues peut lui-même être en panne ici : message bilingue fixe. */}
          <h1 style={{ fontSize: 24 }}>TonApp est momentanément indisponible.</h1>
          <p>Réessayez dans un instant.</p>
          <p lang="en" style={{ opacity: 0.75 }}>
            TonApp is temporarily unavailable. Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              border: "none",
              borderRadius: 999,
              padding: "12px 24px",
              background: "#14282c",
              color: "#f8f2e4",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Réessayer · Try again
          </button>
        </main>
      </body>
    </html>
  );
}
