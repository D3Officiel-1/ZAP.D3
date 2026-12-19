'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Cette page a été remplacée par une structure plus modulaire :
 * - /settings/privacy-data (Confidentialité et données)
 * - /settings/system-preferences (Préférences système)
 * 
 * Nous redirigeons vers le profil qui sert de point d'entrée central.
 */
export default function SettingsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/profile');
  }, [router]);

  return null;
}
