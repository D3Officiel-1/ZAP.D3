'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ZapNavigation } from '@/components/zap-navigation';
import { cn } from '@/lib/utils';

export default function ZapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const uid = window.localStorage.getItem('userId');
    if (!uid) {
      router.replace('/auth');
      return;
    }
    setAuthorized(true);
  }, [router]);

  /*
   * Pendant la vérification :
   * on évite de rendre brièvement le contenu protégé.
   */
  if (authorized === null) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-black">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/20 border-t-white" />
      </div>
    );
  }

  if (!authorized) {
    return null;
  }

  const isFeedPage = pathname === '/zap';

  return (
    <div
      className={cn(
        'relative flex h-[100dvh] w-full overflow-hidden',
        'supports-[height:100svh]:h-[100svh]',
        isFeedPage ? 'bg-black' : 'bg-[#F9F9FC]',
      )}
    >
      {/* Navigation desktop / mobile */}
      <ZapNavigation />

      {/* Zone principale */}
      <main
        className={cn(
          'relative flex min-h-0 min-w-0 flex-1 flex-col',
          /* Sur la page zap (feed), on ne met pas de marge pour que le flux soit centré par rapport à l'écran */
          !isFeedPage && 'md:ml-[120px] lg:ml-[340px]',
          isFeedPage ? 'h-full overflow-hidden bg-black' : 'h-full overflow-y-auto overscroll-contain',
        )}
      >
        {children}
      </main>
    </div>
  );
}
