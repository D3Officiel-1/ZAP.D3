import type { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { ThemeUpdater } from '@/lib/theme';
import { AuthOverlay } from '@/components/AuthOverlay';

export const metadata: Metadata = {
  title: 'D3 OBJECTIF ELITE',
  description: 'Application d\'épargne intelligente et de gestion d\'objectifs financiers.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'D3 ELITE',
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
  themeColor: '#070809',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-dvh bg-white font-sans antialiased overflow-x-hidden">
        <ThemeUpdater />
        <AuthOverlay>
          <main className="relative flex flex-col min-h-dvh bg-white">
            {children}
          </main>
        </AuthOverlay>
        <Toaster />
      </body>
    </html>
  );
}
