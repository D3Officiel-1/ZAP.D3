
'use client';

import dynamic from 'next/dynamic';

const SplashScreen = dynamic(() => import('@/components/splash/SplashScreen'), {
  ssr: false,
});

export default function Page() {
  return (
    <div className="bg-white min-h-screen">
      <SplashScreen />
    </div>
  );
}
