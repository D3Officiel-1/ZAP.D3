
'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene';
import { Environment } from '@react-three/drei';

interface SplashCanvasProps {
  onComplete: () => void;
}

export function SplashCanvas({ onComplete }: SplashCanvasProps) {
  return (
    <div className="w-full h-full relative bg-white">
      <Canvas
        camera={{ position: [0, 0, 12], fov: 35 }}
        dpr={[1, 1.5]} // Limite le DPR pour soulager les processeurs mobiles
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance"
        }}
      >
        <color attach="background" args={['#ffffff']} />
        
        <Suspense fallback={null}>
          <Scene onComplete={onComplete} />
          {/* Preset stable pour garantir les reflets sur mobile */}
          <Environment preset="apartment" />
          
          <ambientLight intensity={0.8} />
          <spotLight position={[8, 12, 8]} angle={0.25} penumbra={1} intensity={1.5} />
          <pointLight position={[-8, -8, -8]} intensity={1} color="#FF9500" />
        </Suspense>
      </Canvas>
      
      {/* Indicateur de chargement très léger en cas de latence WebGL */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-12 h-12 border-2 border-primary/10 border-t-primary rounded-full animate-spin opacity-0 group-data-[loading=true]:opacity-100 transition-opacity" />
      </div>
    </div>
  );
}
