'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene';

/**
 * Conteneur du Splash Screen SKY VAULT.
 * Utilise un rendu haute performance optimisé pour la thématique lumineuse.
 */
export function SplashCanvas({ onComplete }: { onComplete: () => void }) {
  return (
    <div className="w-full h-full relative bg-[#F7FCFF] flex items-center justify-center overflow-hidden">
      <Canvas
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance"
        }}
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <Scene onComplete={onComplete} />
        </Suspense>
      </Canvas>
      
      {/* Overlay de sécurité pour le fond blanc initial */}
      <div className="absolute inset-0 bg-[#F7FCFF] -z-10" />
    </div>
  );
}
