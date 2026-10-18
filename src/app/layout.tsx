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

        {/* Arrière-plan Topographique Orange — Design Haute Précision */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          {/* Lueur d'accentuation dynamique */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/0.08)_0%,transparent_70%)]" />
          
          {/* Motif Topographique SVG Ultra-Moderne */}
          <svg className="absolute inset-0 h-full w-full opacity-[0.16]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="topo-pattern" width="600" height="600" patternUnits="userSpaceOnUse">
                {/* Courbes de niveau maîtresses (Thick lines) */}
                <path 
                  d="M0 300 C 100 270, 200 330, 300 300 S 500 240, 600 300" 
                  stroke="hsl(var(--primary))" strokeWidth="1.8" fill="none" 
                />
                <path 
                   d="M0 100 C 150 70, 300 150, 450 100 S 600 50, 600 100" 
                  stroke="hsl(var(--primary))" strokeWidth="1.8" fill="none" 
                />
                
                {/* Courbes de niveau secondaires (Fine lines) */}
                <path 
                  d="M0 250 C 100 230, 200 270, 300 250 S 500 200, 600 250" 
                  stroke="hsl(var(--primary))" strokeWidth="0.8" fill="none" opacity="0.5"
                />
                <path 
                  d="M0 200 C 100 180, 200 220, 300 200 S 500 160, 600 200" 
                  stroke="hsl(var(--primary))" strokeWidth="0.8" fill="none" opacity="0.3"
                />
                <path 
                  d="M0 150 C 100 130, 200 170, 300 150 S 500 100, 600 150" 
                  stroke="hsl(var(--primary))" strokeWidth="0.8" fill="none" opacity="0.5"
                />
                
                {/* Lignes de relief structurelles (Technical accents) */}
                <path 
                  d="M300 0 C 270 150, 330 300, 300 450 S 240 600, 300 600" 
                  stroke="hsl(var(--primary))" strokeWidth="0.6" fill="none" opacity="0.2"
                />
                <path 
                  d="M150 0 C 130 200, 170 400, 150 600" 
                  stroke="hsl(var(--primary))" strokeWidth="0.4" fill="none" opacity="0.1"
                />
                <path 
                  d="M450 0 C 470 200, 430 400, 450 600" 
                  stroke="hsl(var(--primary))" strokeWidth="0.4" fill="none" opacity="0.1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#topo-pattern)" />
          </svg>

          {/* Masque de dégradé pour adoucir le relief */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/10 to-background/60" />
        </div>

        <AuthOverlay>
          <AppShell>{children}</AppShell>
        </AuthOverlay>

        <Toaster />
      </body>
    </html>
  );
}
