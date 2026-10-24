import type { Metadata, Viewport } from 'next';
import React from 'react';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppShell } from '@/components/AppShell';
import { ThemeUpdater } from '@/lib/theme';
import { AuthOverlay } from '@/components/AuthOverlay';

export const metadata: Metadata = {
  title: {
    default: 'D3 MATH LAB',
    template: '%s | D3 MATH LAB',
  },
  description: 'Calculatrice scientifique intelligente : limites, dérivées, tableaux de signes, variations et graphiques interactifs.',
  applicationName: 'D3 MATH LAB',
  appleWebApp: {
    capable: true,
    title: 'D3 MATH LAB',
    statusBarStyle: 'black-translucent',
    startupImage: '/logo.svg',
  },
  icons: {
    icon: '/logo.svg',
    apple: '/logo.svg',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FF9500',
  userScalable: false,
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
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/0.05)_0%,transparent_70%)]" />
          <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/graphy.png')]" />
        </div>
        <AuthOverlay>
          <AppShell>{children}</AppShell>
        </AuthOverlay>
        <Toaster />
      </body>
    </html>
  );
}
