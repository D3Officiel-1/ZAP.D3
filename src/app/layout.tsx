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

        {/* Arrière-plan Topographique Orange — Visibilité Renforcée */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          {/* Lueur d'accentuation légère */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/0.05)_0%,transparent_60%)]" />
          
          {/* Motif Topographique SVG avec opacité accrue */}
          <svg className="absolute inset-0 h-full w-full opacity-[0.14]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="topo-pattern" width="400" height="400" patternUnits="userSpaceOnUse">
                {/* Courbes de niveau principales */}
                <path 
                  d="M0 200 C 50 180, 100 220, 150 200 S 250 160, 300 200 S 350 240, 400 200" 
                  stroke="hsl(var(--primary))" strokeWidth="1.2" fill="none" 
                />
                <path 
                  d="M0 160 C 60 140, 120 180, 180 160 S 280 120, 340 160 S 380 200, 400 180" 
                  stroke="hsl(var(--primary))" strokeWidth="1.2" fill="none" 
                />
                <path 
                  d="M0 120 C 40 100, 80 140, 140 120 S 240 80, 300 120 S 360 160, 400 140" 
                  stroke="hsl(var(--primary))" strokeWidth="1.2" fill="none" 
                />
                <path 
                  d="M0 80 C 70 60, 140 100, 210 80 S 310 40, 380 80 S 390 120, 400 100" 
                  stroke="hsl(var(--primary))" strokeWidth="1.2" fill="none" 
                />
                <path 
                  d="M0 40 C 30 20, 60 60, 120 40 S 220 0, 280 40 S 340 80, 400 60" 
                  stroke="hsl(var(--primary))" strokeWidth="1.2" fill="none" 
                />
                {/* Lignes de relief perpendiculaires */}
                <path 
                  d="M200 0 C 180 50, 220 100, 200 150 S 160 250, 200 300 S 240 350, 200 400" 
                  stroke="hsl(var(--primary))" strokeWidth="0.8" fill="none" opacity="0.6"
                />
                <path 
                  d="M100 0 C 80 80, 120 160, 100 240 S 60 320, 100 400" 
                  stroke="hsl(var(--primary))" strokeWidth="0.8" fill="none" opacity="0.4"
                />
                <path 
                  d="M300 0 C 320 80, 280 160, 300 240 S 340 320, 300 400" 
                  stroke="hsl(var(--primary))" strokeWidth="0.8" fill="none" opacity="0.4"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#topo-pattern)" />
          </svg>

          {/* Masque de dégradé pour adoucir le relief en bas de page */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/40" />
        </div>

        <AuthOverlay>
          <AppShell>{children}</AppShell>
        </AuthOverlay>

        <Toaster />
      </body>
    </html>
  );
}
