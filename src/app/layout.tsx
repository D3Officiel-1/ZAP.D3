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

        {/* Arrière-plan technique de relief ultra-fin */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          {/* Lueur d'accentuation très légère */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/0.03)_0%,transparent_60%)]" />
          
          {/* Grille technique de base */}
          <div 
            className="absolute inset-0 opacity-[0.02]"
            style={{ 
              backgroundImage: `radial-gradient(hsl(var(--foreground)) 0.5px, transparent 0.5px)`,
              backgroundSize: '32px 32px'
            }}
          />
          
          {/* Motifs de relief techniques SVG */}
          <svg className="absolute inset-0 h-full w-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="technical-grid" width="160" height="160" patternUnits="userSpaceOnUse">
                {/* Lignes de relief fines */}
                <path d="M 0 80 L 160 80 M 80 0 L 80 160" stroke="currentColor" strokeWidth="0.5" fill="none" />
                {/* Cercles de précision */}
                <circle cx="80" cy="80" r="40" stroke="currentColor" strokeWidth="0.5" fill="none" strokeDasharray="4 4" />
                <circle cx="80" cy="80" r="2" fill="currentColor" />
                {/* Repères d'angle */}
                <path d="M 0 10 L 0 0 L 10 0 M 150 0 L 160 0 L 160 10 M 160 150 L 160 160 L 150 160 M 10 160 L 0 160 L 0 150" stroke="currentColor" strokeWidth="1" fill="none" />
                {/* Micro-croix de positionnement */}
                <path d="M 40 40 m -3 0 l 6 0 m -3 -3 l 0 6" stroke="currentColor" strokeWidth="0.5" />
                <path d="M 120 40 m -3 0 l 6 0 m -3 -3 l 0 6" stroke="currentColor" strokeWidth="0.5" />
                <path d="M 40 120 m -3 0 l 6 0 m -3 -3 l 0 6" stroke="currentColor" strokeWidth="0.5" />
                <path d="M 120 120 m -3 0 l 6 0 m -3 -3 l 0 6" stroke="currentColor" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#technical-grid)" />
          </svg>

          {/* Masque de dégradé pour adoucir le relief sur les bords */}
          <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-transparent to-background/40" />
        </div>

        <AuthOverlay>
          <AppShell>{children}</AppShell>
        </AuthOverlay>

        <Toaster />
      </body>
    </html>
  );
}
