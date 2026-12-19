
import type { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthOverlay } from '@/components/AuthOverlay';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { NotificationEngine } from '@/components/NotificationEngine';
import { AutoDepositEngine } from '@/components/AutoDepositEngine';

export const metadata: Metadata = {
  applicationName: 'D3 Épargne',
  title: {
    default: 'D3 Épargne',
    template: '%s · D3 Épargne',
  },
  description: 'Épargne intelligente et protection financière, dans une seule app.',
  manifest: '/manifest.webmanifest',
  icons: {
    apple: [
      { url: '/logo.svg', sizes: '180x180', type: 'image/svg+xml' },
    ],
  },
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
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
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
        {/* Indispensable pour forcer Safari à utiliser le logo lors de l'ajout à l'écran d'accueil */}
        <link rel="apple-touch-icon" href="/logo.svg" />
      </head>
      <body className="min-h-[100dvh] bg-background text-foreground antialiased selection:bg-primary/20">
        <FirebaseClientProvider>
          <NotificationEngine />
          <AutoDepositEngine />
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
