'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene';

/**
 * Conteneur du Splash Screen cinématique.
 * Définit l'environnement bleu nuit profond (#050B18).
 */
export function SplashCanvas({ onComplete }: { onComplete: () => void }) {
  return (
    <div className="w-full h-full relative bg-[#050B18] flex items-center justify-center overflow-hidden">
      <Canvas
        shadows
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5], fov: 35 }}
      >
        <color attach="background" args={['#050B18']} />
        <fog attach="fog" args={['#050B18', 2, 10]} />
        <Scene onComplete={onComplete} />
      </Canvas>
    </div>
  );
}
