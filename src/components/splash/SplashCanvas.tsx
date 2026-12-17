'use client';

import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { CinematicCamera } from './effects/CinematicCamera';
import { PostProcessing } from './effects/PostProcessing';
import { ParticleField } from './scenes/ParticleField';
import { GlassRing } from './scenes/GlassRing';
import { IVORY, Stage } from '../stage';

export function SplashCanvas({ stage }: { stage: Stage }) {
  const glConfig = useMemo(
    () => ({
      antialias: true,
      powerPreference: 'high-performance' as const,
      alpha: false,
      stencil: false,
    }),
    []
  );

  return (
    <div className="absolute inset-0 z-0" style={{ background: IVORY }}>
      <Canvas
        gl={glConfig}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 28], fov: 45, near: 0.1, far: 100 }}
      >
        <color attach="background" args={[IVORY]} />
        <fog attach="fog" args={[IVORY, 18, 46]} />

        <Suspense fallback={null}>
          <ambientLight intensity={0.9} />
          <directionalLight position={[6, 8, 6]} intensity={1.4} color="#FFF3E0" />
          <pointLight position={[-8, -4, 6]} intensity={30} color="#5856D6" />
          <pointLight position={[8, 2, 4]} intensity={30} color="#FF9500" />

          {/* Studio photo procédural : aucun HDR distant à charger */}
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={5} position={[0, 7, -4]} scale={[16, 4, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={2.5} position={[0, -6, 2]} scale={[14, 3, 1]} color="#FFF1DC" />
            <Lightformer form="ring" intensity={4} position={[-6, 0, 3]} scale={4} color="#FFB347" />
            <Lightformer form="rect" intensity={3} position={[7, -1, 3]} scale={[3, 9, 1]} color="#8E8CFF" />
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
