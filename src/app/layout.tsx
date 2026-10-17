import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import React from 'react';
import { Header } from '@/components/Header';
import { NavigationDock } from '@/components/NavigationDock';

export const metadata: Metadata = {
  title: 'Mes Objectifs - Côte d\'Ivoire',
  description: 'Suivi personnel d\'épargne en Franc CFA.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Mes Objectifs',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#FF9500',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full">
      <body className="h-full antialiased font-sans bg-neutral-50 selection:bg-orange-100 overflow-x-hidden">
        
        {/* Background Animé Persistant */}
        <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-40">
          <div className="absolute top-[-5%] right-[-5%] w-[50%] h-[50%] bg-orange-500/10 blur-[80px] rounded-full animate-float" />
          <div className="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] bg-orange-400/10 blur-[70px] rounded-full animate-float" style={{ animationDelay: '2s' }} />
        </div>

        <div className="flex flex-col min-h-screen text-neutral-900 portrait:pb-28 landscape:pr-28 safe-area-all bg-transparent">
          <Header />
          <main className="flex-1 px-5 pb-4 overflow-y-auto hide-scrollbar">
            {children}
          </main>
          <NavigationDock />
        </div>

        <Toaster />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}

function ServiceWorkerRegister() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    return (
      <script
        dangerouslySetInnerHTML={{
          __html: `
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
          `,
        }}
      />
    );
  }
  return null;
}
