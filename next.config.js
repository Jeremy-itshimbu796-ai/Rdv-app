const defaultCache = require("next-pwa/cache");

// Hors ligne : seuls les fichiers statiques (JS, CSS, polices, images) sont mis en cache.
// Les pages et données privées (dashboard, admin, API) ne sont jamais stockées sur l'appareil :
// sans réseau, l'utilisateur voit la page /hors-ligne au lieu d'une copie périmée de son espace.
const CACHES_PRIVES = new Set(["next-data", "apis", "others", "cross-origin", "static-data-assets"]);

const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
  runtimeCaching: defaultCache.filter((regle) => !CACHES_PRIVES.has(regle.options?.cacheName)),
  fallbacks: { document: "/hors-ligne" },
});

const estDev = process.env.NODE_ENV === "development";

// Origine Supabase (API REST, Auth, Storage, Realtime).
const supabaseOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").origin;
  } catch {
    return "https://*.supabase.co";
  }
})();
const supabaseWs = supabaseOrigin.replace(/^https:/, "wss:");

const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js injecte des scripts inline pour l'hydratation ; 'unsafe-eval' uniquement en dev (HMR).
  `script-src 'self' 'unsafe-inline'${estDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  `img-src 'self' data: blob: ${supabaseOrigin} https://tile.openstreetmap.org`,
  `connect-src 'self' ${supabaseOrigin} ${supabaseWs}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(estDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

module.exports = withPWA(nextConfig);
