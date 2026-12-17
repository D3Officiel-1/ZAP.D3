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
    <div className="absolute inset-0 z-0 bg-[#070809]">
      <Canvas
        {...canvasConfig}
        camera={{ position: [0, 0, 15], fov: 45 }}
      >
        <Suspense fallback={null}>
          {/* Environnement Dark Premium */}
          <color attach="background" args={['#070809']} />
          
          <ambientLight intensity={0.2} />
          
          {/* Lumières Volumétriques Cinématiques */}
          <pointLight position={[10, 10, 10]} intensity={2} color="#FF9500" />
          <pointLight position={[-10, -10, -10]} intensity={1} color="#5856D6" />
          
          <spotLight 
            position={[0, 15, 5]} 
            angle={0.2} 
            penumbra={1} 
            intensity={4} 
            castShadow 
            color="#FFD700"
          />
          
          <CinematicCamera stage={stage} />
          
          <group position={[0, 0, 0]}>
            <EnergyCore stage={stage} />
            <Logo3D stage={stage} />
          </group>

          <PostProcessing />
        </Suspense>
      </Canvas>
      
      {/* Vignetage radial pour le focus central */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(7,8,9,0.8)_80%,#070809_100%)] pointer-events-none" />
    </div>
  );
}
