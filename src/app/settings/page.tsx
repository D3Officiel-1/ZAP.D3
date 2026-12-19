'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Cette page est obsolète. Nous redirigeons vers le profil.
 */
export default function SettingsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/profile');
  }, [router]);

  return null;
}
