'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ZapNavigation } from '@/components/zap-navigation';

export default function ZapLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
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

  return (
    <div className="h-[100dvh] w-full bg-[#F9F9FC] md:flex overflow-hidden">
      <ZapNavigation />
      {/* Ajout d'une marge à gauche pour la barre desktop flottante */}
      <main className="flex-1 relative md:ml-[120px] lg:ml-[340px] transition-all duration-700 h-full overflow-hidden">
        {children}
      </main>
    </div>
  );
}
