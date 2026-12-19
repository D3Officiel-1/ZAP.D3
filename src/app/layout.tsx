import type { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthOverlay } from '@/components/AuthOverlay';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { NotificationEngine } from '@/components/NotificationEngine';
import { PWAHandler } from '@/components/PWAHandler';

export const metadata: Metadata = {
  applicationName: 'D3 Épargne',
  title: {
    default: 'D3 Épargne',
    template: '%s · D3 Épargne',
  },
  description: 'Épargne intelligente et protection financière, dans une seule app.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'D3 Épargne',
  },
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },
  icons: {
    icon: '/logo.svg',
    apple: '/logo.svg',
  },
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'default',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#F2F2F7',
  colorScheme: 'light',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="bg-background">
      <head>
        {/* Icône PWA SVG haute qualité */}
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/logo.svg" />
      </head>
      <body className="min-h-[100dvh] bg-background text-foreground antialiased selection:bg-primary/20">
        <FirebaseClientProvider>
          <PWAHandler />
          <NotificationEngine />
          <AuthOverlay>
            <main id="app-content" className="relative flex min-h-[100dvh] w-full flex-col">
              {children}
            </main>
          </AuthOverlay>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}