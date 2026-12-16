
'use client';

import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { CinematicCamera } from './effects/CinematicCamera';
import { EnergyCore } from './scenes/EnergyCore';
import { PostProcessing } from './effects/PostProcessing';

interface SplashCanvasProps {
  stage: string;
}

/**
 * Moteur de rendu WebGL pour le SplashScreen.
 * Optimisé pour React 19 et Fiber v9.8+.
 */
export function SplashCanvas({ stage }: SplashCanvasProps) {
  // Configuration stable du Canvas pour éviter les erreurs de réconciliation
  const canvasConfig = useMemo(() => ({
    gl: { 
      antialias: true, 
      powerPreference: "high-performance" as const,
      alpha: true,
      stencil: false,
      depth: true,
      preserveDrawingBuffer: false
    },
    shadows: false,
    dpr: [1, 2] as [number, number],
  }), []);

  return (
    <div className="absolute inset-0 z-0 bg-white transition-colors duration-700">
      <Canvas
        {...canvasConfig}
        camera={{ position: [0, 0, 10], fov: 45 }}
      >
        <Suspense fallback={null}>
          <color attach="background" args={['#ffffff']} />
          <ambientLight intensity={0.5} />
          
          <CinematicCamera stage={stage} />
          <EnergyCore stage={stage} />
          <PostProcessing />
        </Suspense>
      </Canvas>
      
      {/* Visual overlay for legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white pointer-events-none" />
    </div>
  );
}
