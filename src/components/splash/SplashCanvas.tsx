
'use client';

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene';
import { Environment, Float } from '@react-three/drei';

interface SplashCanvasProps {
  onComplete: () => void;
}

export function SplashCanvas({ onComplete }: SplashCanvasProps) {
  return (
    <div className="w-full h-full relative cursor-none pointer-events-none">
      <Canvas
        shadows
        camera={{ position: [0, 0, 15], fov: 35 }}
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
          
          <Environment preset="studio" />
          
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} castShadow />
          <pointLight position={[-10, -10, -10]} intensity={1} color="#FF9500" />
        </Suspense>

        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          {/* Global levitation effect */}
        </Float>
      </Canvas>
    </div>
  );
}
