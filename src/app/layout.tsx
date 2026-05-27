import type { Metadata } from "next";
import { Inter, Space_Grotesk, Sora, DM_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800'],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: "TERAVOX AI — Intelligence Artificielle pour Expertises Topographiques",
  description: "Première plateforme IA africaine dédiée aux expertises topographiques, foncières et judiciaires. Transcription intelligente en français et génération automatique de documents professionnels.",
  keywords: ["TERAVOX", "IA", "intelligence artificielle", "expertise topographique", "transcription", "français", "Bénin", "expertise judiciaire"],
  authors: [{ name: "TERAVOX AI" }],
  icons: {
    icon: "/teravox-logo.png",
  },
  openGraph: {
    title: "TERAVOX AI",
    description: "Transformer la parole terrain en intelligence exploitable — Transcription IA en français",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${sora.variable} ${dmSans.variable} antialiased bg-background text-foreground overflow-x-hidden`}
        style={{ fontFamily: 'var(--font-dm-sans), var(--font-inter), system-ui, sans-serif' }}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
