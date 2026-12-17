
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
        camera={{ position: [0, 0, 10], fov: 40 }}
        dpr={[1, 2]} // Optimisé pour Retina/iPhone
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
          depth: true
        }}
      >
        <color attach="background" args={['#ffffff']} />
        
        <Suspense fallback={null}>
          <Scene onComplete={onComplete} />
          
          {/* Éclairage Studio Premium */}
          <Environment preset="studio" />
          
          <ambientLight intensity={0.6} />
          <spotLight 
            position={[10, 10, 10]} 
            angle={0.15} 
            penumbra={1} 
            intensity={2} 
            color="#FFD700"
          />
          <pointLight position={[-10, -10, -10]} intensity={1} color="#ffffff" />
        </Suspense>
      </Canvas>
      
      {/* Background overlay subtile */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-white/20 pointer-events-none" />
    </div>
  );
}
