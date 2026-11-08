import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Press_Start_2P, VT323 } from "next/font/google";
import "./globals.css";

import { config } from '@fortawesome/fontawesome-svg-core';
import '../node_modules/@fortawesome/fontawesome-svg-core/styles.css';

import ClientOverlays from './components/ClientOverlays';

config.autoAddCss = false;

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const pressStart2P = Press_Start_2P({
  variable: "--font-arcade",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const vt323 = VT323({
  variable: "--font-terminal",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#08080c",
};

export const metadata: Metadata = {
  metadataBase: new URL('https://tagclubvit.github.io/tag_website'),
  title: {
    default: 'TAG Club | Technology & Gaming Club VIT',
    template: '%s | TAG Club VIT',
  },
  description: 'The premier technology, game development, and esports collective at VIT Vellore. Quests, workshops, tournaments, and developer chronicles.',
  keywords: [
    'TAG Club',
    'TAG VIT',
    'Technology and Gaming Club',
    'VIT Vellore',
    'Esports VIT',
    'Game Development',
    'Hackathons',
    'Gaming Community',
  ],
  authors: [{ name: 'TAG Club VIT' }],
  creator: 'TAG Club VIT',
  publisher: 'TAG Club VIT',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://tagclubvit.github.io/tag_website',
    siteName: 'TAG Club VIT',
    title: 'TAG Club | Technology & Gaming Club VIT',
    description: 'The premier technology, game development, and esports collective at VIT Vellore.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TAG Club | Technology & Gaming Club VIT',
    description: 'The premier technology, game development, and esports collective at VIT Vellore.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${pressStart2P.variable} ${vt323.variable} antialiased`}
      >
        <ClientOverlays>
          {children}
        </ClientOverlays>
      </body>
    </html>
  );
}
