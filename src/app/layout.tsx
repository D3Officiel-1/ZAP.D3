import type { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthOverlay } from '@/components/AuthOverlay';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { NotificationEngine } from '@/components/NotificationEngine';

/* =========================================
   ROOT LAYOUT — IMMERSION TOTALE ELITE
   Configuration pour une PWA bord-à-bord.
========================================= */

export const metadata: Metadata = {
  title: 'D3 ÉPARGNE ELITE',
  description: 'Système complet d’épargne intelligente et de protection financière.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent', // Permet au contenu de passer sous la barre de statut
    title: 'D3 ÉPARGNE',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover', // INDISPENSABLE pour l'immersion sous l'encoche (notch)
  themeColor: '#ffffff',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full w-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Unbounded:wght@600;800;900&display=swap" />
      </head>
      <body className="font-sans antialiased selection:bg-primary/20 text-foreground h-full w-full m-0 p-0 overflow-hidden bg-white">
        <FirebaseClientProvider>
          <NotificationEngine />
          <AuthOverlay>
            {/* Le conteneur principal ne doit pas avoir de couleur forcée pour laisser les pages colorer l'écran */}
            <main id="app-content" className="relative flex w-full min-w-0 min-h-0 flex-1 flex-col overflow-hidden h-full">
              {children}
            </main>
          </AuthOverlay>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
