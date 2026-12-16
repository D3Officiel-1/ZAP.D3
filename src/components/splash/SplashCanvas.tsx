
'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { CinematicCamera } from './effects/CinematicCamera';
import { EnergyCore } from './scenes/EnergyCore';
import { PostProcessing } from './effects/PostProcessing';

interface SplashCanvasProps {
  stage: string;
}

export function SplashCanvas({ stage }: SplashCanvasProps) {
  return (
    <div className="absolute inset-0 z-0 bg-white dark:bg-neutral-950 transition-colors duration-700">
      <Canvas
        gl={{ 
          antialias: true, 
          powerPreference: "high-performance",
          alpha: true 
        }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <color attach="background" args={['#ffffff']} />
          <ambientLight intensity={0.5} />
          
          <CinematicCamera stage={stage} />
          <EnergyCore stage={stage} />
          <PostProcessing />
        </Suspense>
      </Canvas>
      
      {/* Overlay dégradé pour adoucir les bords et favoriser la lisibilité du texte */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white dark:to-neutral-950 pointer-events-none" />
    </div>
  );
}
