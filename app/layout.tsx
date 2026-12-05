import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Noto_Sans_Arabic, Space_Grotesk } from "next/font/google";
import { ToastProvider } from "@/components/Toast";
import { LangueProvider } from "@/components/i18n/LangueProvider";
import { sensEcriture } from "@/lib/i18n/config";
import { messagesPour } from "@/lib/i18n/messages";
import { obtenirLangue, obtenirTraducteur } from "@/lib/i18n/serveur";
import "./globals.css";
import "@/components/ui/ui.css";

// Polices téléchargées au build et servies par l'application : aucun appel à Google côté visiteur.
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-space-grotesk",
});
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});
// Arabe : les polices latines n'ont pas ces caractères. Chargée seulement si la page est en arabe (preload: false).
const notoArabe = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "600", "700"],
  display: "swap",
  preload: false,
  variable: "--font-arabe",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-ibm-plex-mono",
});

export function generateMetadata(): Metadata {
  const t = obtenirTraducteur();
  return {
    title: t("commun.titreSite"),
    description: t("commun.descriptionSite"),
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: "TonApp",
    },
    icons: {
      icon: [
        { url: "/logo.svg", type: "image/svg+xml" },
        { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#14282c",
  width: "device-width",
  initialScale: 1,
  // Le contenu va jusqu'aux bords (iPhone à encoche) ; les marges de sécurité sont gérées en CSS.
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Langue de la requête (cookie, puis navigateur) : lang et dir sur <html>, textes pour les composants client.
  const langue = obtenirLangue();
  return (
    <html
      lang={langue}
      dir={sensEcriture(langue)}
      className={`${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable} ${notoArabe.variable}`}
    >
      <body>
        <LangueProvider langue={langue} messages={messagesPour(langue)}>
          <ToastProvider>{children}</ToastProvider>
        </LangueProvider>
      </body>
    </html>
  );
}
