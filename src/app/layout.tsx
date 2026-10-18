'use client';

import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import React, { useEffect } from 'react';
import { AppShell } from '@/components/AppShell';
import { ThemeUpdater } from '@/lib/theme';
import { AuthOverlay } from '@/components/AuthOverlay';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js').then(
          function(registration) {
            console.log('ServiceWorker registration successful with scope: ', registration.scope);
          },
          function(err) {
            console.log('ServiceWorker registration failed: ', err);
          }
        );
      });
    }
  }, []);

  return (
    <html lang="fr" className="h-full">
      <head>
        <title>D3 OBJECTIF</title>
        <meta name="description" content="Suivi personnel d'épargne intelligent." />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/logo.svg" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="D3 OBJECTIF" />
        <meta name="theme-color" content="#FF9500" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0, viewport-fit=cover" />
      </head>
      <body className="h-full antialiased font-sans bg-neutral-50 selection:bg-orange-100 overflow-x-hidden">
        
        <ThemeUpdater />
        
        {/* Background Animé Persistant */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-40">
          <div className="absolute top-[-5%] right-[-5%] w-[50%] h-[50%] bg-orange-500/10 blur-[80px] rounded-full animate-float" />
          <div className="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] bg-orange-400/10 blur-[70px] rounded-full animate-float" style={{ animationDelay: '2s' }} />
        </div>

        <AuthOverlay>
          <AppShell>
            {children}
          </AppShell>
        </AuthOverlay>

        <Toaster />
      </body>
    </html>
  );
}
