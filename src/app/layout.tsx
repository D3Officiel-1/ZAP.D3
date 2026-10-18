import type { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppShell } from '@/components/AppShell';
import { ThemeUpdater } from '@/lib/theme';
import { AuthOverlay } from '@/components/AuthOverlay';

export const metadata: Metadata = {
  title: {
    default: 'D3 OBJECTIF',
    template: '%s | D3 OBJECTIF',
  },
  description: "Suivi personnel d'épargne intelligent.",
  applicationName: 'D3 OBJECTIF',
  manifest: '/manifest.json',
  icons: {
    icon: '/logo.svg',
    apple: '/logo.svg',
  },
  appleWebApp: {
    capable: true,
    title: 'D3 OBJECTIF',
    statusBarStyle: 'black-translucent',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FF9500',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-dvh overflow-x-hidden bg-background font-sans antialiased selection:bg-orange-500/20 selection:text-foreground">
        <ThemeUpdater />

        {/* Arrière-plan technique stylisé */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          {/* Grille de points technique */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,hsl(var(--primary)/0.03)_0%,transparent_70%)] opacity-50" />
          <div 
            className="absolute inset-0"
            style={{ 
              backgroundImage: `radial-gradient(hsl(var(--border)/0.5) 0.5px, transparent 0.5px)`,
              backgroundSize: '24px 24px'
            }}
          />
          
          {/* Masque radial pour adoucir les bords */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background" />
          
          {/* Lignes de design organiques "dessinées" */}
          <svg className="absolute inset-0 h-full w-full opacity-[0.03]" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 10 Q 25 5, 50 10 T 100 10" stroke="currentColor" fill="none" strokeWidth="0.1" />
            <path d="M0 90 Q 25 95, 50 90 T 100 90" stroke="currentColor" fill="none" strokeWidth="0.1" />
          </svg>
        </div>

        <AuthOverlay>
          <AppShell>{children}</AppShell>
        </AuthOverlay>

        <Toaster />
      </body>
    </html>
  );
}
