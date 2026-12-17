'use client';

import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, ContactShadows } from '@react-three/drei';
import { CinematicCamera } from './effects/CinematicCamera';
import { PostProcessing } from './effects/PostProcessing';
import { ParticleField } from './scenes/ParticleField';
import { GlassRing } from './scenes/GlassRing';
import { IVORY, Stage } from '../stage';

/**
 * Configuration du Canvas optimisée pour iPhone.
 */
export function SplashCanvas({ stage }: { stage: Stage }) {
  const glConfig = useMemo(
    () => ({
      antialias: false, 
      powerPreference: 'high-performance' as const,
      alpha: true,
      stencil: false,
      depth: true,
    }),
    []
  );

  return (
    <div className="absolute inset-0 z-0 bg-white">
      <Canvas
        gl={glConfig}
        dpr={[1, 2]} 
        camera={{ position: [0, 0, 20], fov: 45, near: 0.1, far: 100 }}
      >
        <color attach="background" args={['#ffffff']} />
        <fog attach="fog" args={['#ffffff', 10, 40]} />

        <Suspense fallback={null}>
          <ambientLight intensity={1.5} />
          <spotLight position={[10, 20, 10]} angle={0.15} penumbra={1} intensity={2} color="#ffffff" castShadow />
          <pointLight position={[-10, -10, -10]} intensity={1} color="#FF9500" />
          
          <Environment preset="studio" />

          <CinematicCamera stage={stage} />
          <ParticleField stage={stage} />
          <GlassRing stage={stage} />
          
          <ContactShadows 
            position={[0, -4, 0]} 
            opacity={0.15} 
            scale={20} 
            blur={2.5} 
            far={10} 
            color="#000000" 
          />

          <PostProcessing />
        </Suspense>
      </Canvas>
    </div>
  );
}
