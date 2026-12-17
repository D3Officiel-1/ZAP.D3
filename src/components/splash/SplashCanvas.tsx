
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
        camera={{ position: [0, 0, 12], fov: 40 }}
        dpr={[1, 2]}
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance"
        }}
      >
        <color attach="background" args={['#ffffff']} />
        
        <Suspense fallback={null}>
          <Scene onComplete={onComplete} />
          <Environment preset="city" />
          
          <ambientLight intensity={1} />
          <spotLight position={[10, 15, 10]} angle={0.3} penumbra={1} intensity={2} />
          <pointLight position={[-10, -10, -10]} intensity={1.5} color="#FF9500" />
        </Suspense>
      </Canvas>
      
      {/* Loader discret en cas de chargement lent des polices */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );
}
