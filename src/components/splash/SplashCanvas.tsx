'use client';

import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { CinematicCamera } from './effects/CinematicCamera';
import { EnergyCore } from './scenes/EnergyCore';
import { Logo3D } from './scenes/Logo3D';
import { PostProcessing } from './effects/PostProcessing';

interface SplashCanvasProps {
  stage: string;
}

export function SplashCanvas({ stage }: SplashCanvasProps) {
  const canvasConfig = useMemo(() => ({
    gl: { 
      antialias: true, 
      powerPreference: "high-performance" as const,
      alpha: true,
      stencil: false,
      depth: true,
    },
    shadows: true,
    dpr: [1, 2] as [number, number],
  }), []);

  return (
    <div className="absolute inset-0 z-0 bg-white">
      <Canvas
        {...canvasConfig}
        camera={{ position: [0, 0, 10], fov: 45 }}
      >
        <Suspense fallback={null}>
          <color attach="background" args={['#ffffff']} />
          <ambientLight intensity={0.8} />
          <pointLight position={[10, 10, 10]} intensity={1.5} color="#FF9500" />
          <spotLight 
            position={[0, 5, 10]} 
            angle={0.3} 
            penumbra={1} 
            intensity={2} 
            castShadow 
          />
          
          <CinematicCamera stage={stage} />
          
          <group position={[0, 0, 0]}>
            <EnergyCore stage={stage} />
            <Logo3D stage={stage} />
          </group>

          <PostProcessing />
        </Suspense>
      </Canvas>
      
      {/* Overlay doux pour la lisibilité typographique */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/40 pointer-events-none" />
    </div>
  );
}
