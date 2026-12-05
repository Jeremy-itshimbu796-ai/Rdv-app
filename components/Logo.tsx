/**
 * Logo TonApp : bulle de message cochée (réservation confirmée par message) sur pastille souci.
 * Même dessin que public/logo.svg et les icônes de l'application (public/icon-*.png).
 */
export function LogoTonApp({ taille = 32, className }: { taille?: number; className?: string }) {
  return (
    <svg
      className={`logo-tonapp${className ? ` ${className}` : ""}`}
      width={taille}
      height={taille}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="120" height="120" rx="28" fill="#f0a93a" />
      <path
        d="M30 30h60a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10H56L40 99V86h-10a10 10 0 0 1-10-10V40a10 10 0 0 1 10-10z"
        fill="#14282c"
      />
      <polyline
        points="42,58 54,70 77,47"
        fill="none"
        stroke="#f0a93a"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
