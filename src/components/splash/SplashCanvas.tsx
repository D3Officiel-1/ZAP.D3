'use client';

import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { CinematicCamera } from './effects/CinematicCamera';
import { PostProcessing } from './effects/PostProcessing';
import { ParticleField } from './scenes/ParticleField';
import { GlassRing } from './scenes/GlassRing';
import { IVORY, Stage } from '../stage';

/**
 * Configuration du Canvas optimisée pour iPhone.
 * Désactivation de l'antialias natif car nous utilisons l'EffectComposer.
 */
export function SplashCanvas({ stage }: { stage: Stage }) {
  const glConfig = useMemo(
    () => ({
      antialias: false, // Désactivé pour de meilleures perfs avec PostProcessing
      powerPreference: 'high-performance' as const,
      alpha: false,
      stencil: false,
      depth: true,
    }),
    []
  );

  return (
    <div className="absolute inset-0 z-0" style={{ background: IVORY }}>
      <Canvas
        gl={glConfig}
        dpr={[1, 2]} // Capping à 2 pour éviter le lag sur les écrans Retina 3x
        camera={{ position: [0, 0, 28], fov: 45, near: 0.1, far: 100 }}
      >
        <color attach="background" args={[IVORY]} />
        <fog attach="fog" args={[IVORY, 15, 45]} />

        <Suspense fallback={null}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 5, 5]} intensity={1.2} color="#FFF3E0" />
          <pointLight position={[-10, -5, 5]} intensity={20} color="#5856D6" />
          <pointLight position={[10, 5, 5]} intensity={20} color="#FF9500" />

          <Environment resolution={128}>
            <Lightformer form="rect" intensity={4} position={[0, 7, -4]} scale={[16, 4, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={2} position={[0, -6, 2]} scale={[14, 3, 1]} color="#FFF1DC" />
            <Lightformer form="ring" intensity={3} position={[-6, 0, 3]} scale={4} color="#FFB347" />
          </Environment>

          <CinematicCamera stage={stage} />
          <ParticleField stage={stage} />
          <GlassRing stage={stage} />
          <PostProcessing />
        </Suspense>
      </Canvas>
    </div>
  );
}
