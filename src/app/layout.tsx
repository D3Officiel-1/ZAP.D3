import type { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthOverlay } from '@/components/AuthOverlay';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { NotificationEngine } from '@/components/NotificationEngine';
import { AutoDepositEngine } from '@/components/AutoDepositEngine';
import { ThemeInitializer } from '@/components/ThemeInitializer';
import { PWAHandler } from '@/components/PWAHandler';
import { themeInitScript } from '@/lib/theme';

/* =========================================================
   D3 ÉPARGNE — ROOT LAYOUT (iOS 27)
   Sobre · Natif · Accessible · Clair / Sombre
   ========================================================= */

export const metadata: Metadata = {
  applicationName: 'D3 Épargne',
  title: {
    default: 'D3 Épargne',
    template: '%s · D3 Épargne',
  },
  description:
    'Épargne intelligente et protection financière, dans une seule app.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icons/icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/logo.svg', type: 'image/svg+xml' },
    ],
    // iOS n'accepte que le PNG pour l'icône de l'écran d'accueil (le SVG est ignoré)
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    title: 'D3 Épargne',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },
  openGraph: {
    type: 'website',
    siteName: 'D3 Épargne',
    title: 'D3 Épargne',
    description:
      'Épargne intelligente et protection financière, dans une seule app.',
    locale: 'fr_FR',
  },
  robots: { index: false, follow: false },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F2F2F7' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* Applique thème + accent avant le premier affichage (aucun flash) */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-[100dvh] overflow-x-hidden bg-background text-foreground antialiased selection:bg-primary/20">
        <ThemeInitializer />
        <PWAHandler />

        <a
          href="#app-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-[calc(var(--safe-top)+12px)] focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Aller au contenu
        </a>

        <FirebaseClientProvider>
          <NotificationEngine />
          <AutoDepositEngine />

          <AuthOverlay>
            <main
              id="app-content"
              className="relative mx-auto flex min-h-[100dvh] w-full max-w-[640px] flex-col pt-safe pb-safe"
            >
              {children}
            </main>
          </AuthOverlay>

          <Toaster />
        </FirebaseClientProvider>

        <div id="portal-root" />
      </body>
    </html>
  );
}