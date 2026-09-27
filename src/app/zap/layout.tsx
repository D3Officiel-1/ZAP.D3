'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ZapNavigation } from '@/components/zap-navigation';
import { cn } from '@/lib/utils';

export default function ZapLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const uid = localStorage.getItem('userId');
    if (!uid) {
      router.replace('/auth');
    } else {
      setAuthorized(true);
    }
  }, [router]);

  if (!authorized) return null;

  // On vérifie si on est sur la page du flux pour adapter le fond
  const isFeedPage = pathname === '/zap';

  return (
    <div className={cn(
      "h-[100dvh] w-full md:flex overflow-hidden transition-colors duration-700",
      isFeedPage ? "bg-black" : "bg-[#F9F9FC]"
    )}>
      <ZapNavigation />
      {/* Ajout d'une marge à gauche pour la barre desktop flottante */}
      <main className="flex-1 relative md:ml-[120px] lg:ml-[340px] transition-all duration-700 h-full overflow-hidden">
        {children}
      </main>
    </div>
  );
}
