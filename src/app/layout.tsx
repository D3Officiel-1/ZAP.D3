import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import React from 'react';

export const metadata: Metadata = {
  title: 'SavingsGoals - Visualisez votre épargne',
  description: 'Un outil simple et local pour suivre vos objectifs financiers.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#10b981',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full">
      <body className="h-full antialiased font-sans bg-neutral-50">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
