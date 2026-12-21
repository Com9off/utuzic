import { MediaUnlock } from "@/components/MediaUnlock";
import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: ["500", "700"] });
const mono = Space_Mono({ variable: "--font-mono-rec", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: { default: "UTUZIC, le réseau 100 % musique", template: "%s · UTUZIC" },
  description:
    "Trouve ton beatmaker, ton studio, ton clippeur partout en France. Ou découvre les pépites avant tout le monde.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "UTUZIC", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#07060b", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} ${grotesk.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <MediaUnlock />
        {children}
      </body>
    </html>
  );
}
