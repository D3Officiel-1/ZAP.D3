'use client';

import React, { Suspense, memo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene';

interface SplashCanvasProps {
  onComplete: () => void;
}

/**
 * Fallback visuel immédiat pendant le chargement du contexte WebGL.
 */
function CanvasFallback() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background: 'radial-gradient(circle at 50% 40%, #EAF8FF 0%, #F7FCFF 55%, #FFFFFF 100%)',
      }}
    />
  );
}

/**
 * Conteneur optimisé pour le Splash Screen SKY VAULT.
 * Paramétrage spécifique pour la fluidité sur iOS et la réduction de la charge GPU.
 */
function SplashCanvasComponent({ onComplete }: SplashCanvasProps) {
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        backgroundColor: '#F7FCFF',
        contain: 'strict',
        isolation: 'isolate',
      }}
    >
      <Canvas
        frameloop="always"
        dpr={1} // Fixé à 1 pour limiter la charge GPU sur mobile tout en restant net
        camera={{
          position: [0, 0, 6],
          fov: 45,
          near: 0.1,
          far: 100,
        }}
        gl={{
          alpha: false, // Fond opaque pour de meilleures performances
          antialias: true,
          powerPreference: 'default',
          stencil: false,
          depth: true,
          preserveDrawingBuffer: false,
        }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor('#F7FCFF', 1);
          gl.toneMapping = 3; // ACESFilmicToneMapping
          gl.toneMappingExposure = 1.1;
          scene.background = null;
        }}
      >
        <Suspense fallback={<CanvasFallback />}>
          <Scene onComplete={onComplete} />
        </Suspense>
      </Canvas>

      {/* Halo atmosphérique pour adoucir la scène 3D */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, transparent 25%, rgba(234,248,255,0.12) 75%, rgba(255,255,255,0.3) 100%)',
        }}
      />
    </div>
  );
}

export const SplashCanvas = memo(SplashCanvasComponent);
