'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene';

/**
 * Conteneur du Splash Screen cinématique D3 ÉPARGNE.
 * Fond bleu nuit #050B18.
 */
export function SplashCanvas({ onComplete }: { onComplete: () => void }) {
  return (
    <div className="w-full h-full relative bg-[#050B18] flex items-center justify-center overflow-hidden">
      <Canvas
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        dpr={[1, 2]} // Optimisation mobile : pas de 3x
        camera={{ position: [0, 0, 5], fov: 38 }}
      >
        <color attach="background" args={['#050B18']} />
        <Scene onComplete={onComplete} />
      </Canvas>
    </div>
  );
}
