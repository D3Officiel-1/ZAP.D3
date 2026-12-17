import type { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { ThemeUpdater } from '@/lib/theme';
import { AuthOverlay } from '@/components/AuthOverlay';
import { FirebaseClientProvider } from '@/firebase/client-provider';

export const metadata: Metadata = {
  title: 'D3 ÉPARGNE ELITE',
  description: 'Système complet d\'épargne intelligente et de protection financière.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'D3 ÉPARGNE',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/logo.svg', type: 'image/svg+xml' }
    ],
    apple: [
      { url: '/logo.svg', type: 'image/svg+xml' }
    ],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-dvh bg-white font-sans antialiased overflow-x-hidden selection:bg-primary/20">
        <FirebaseClientProvider>
          <ThemeUpdater />
          <AuthOverlay>
            <main className="relative flex flex-col min-h-dvh bg-white">
              {children}
            </main>
          </AuthOverlay>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
