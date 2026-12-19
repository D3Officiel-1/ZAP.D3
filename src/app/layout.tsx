import type { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthOverlay } from '@/components/AuthOverlay';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { NotificationEngine } from '@/components/NotificationEngine';

export const metadata: Metadata = {
  applicationName: 'D3 Épargne',
  title: {
    default: 'D3 Épargne Elite',
    template: '%s · D3 Épargne',
  },
  description: 'Système complet d’épargne intelligente et de protection financière.',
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
  other: {
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-title': 'D3 Épargne',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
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
    <html lang="fr" className="bg-[#F2F2F7] h-full">
      <body className="bg-[#F2F2F7] text-[#1C1C1E] antialiased selection:bg-primary/20 min-h-full flex flex-col">
        <FirebaseClientProvider>
          <NotificationEngine />
          <AuthOverlay>
            <main id="app-content" className="relative flex-1 flex flex-col w-full min-h-full">
              {children}
            </main>
          </AuthOverlay>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
