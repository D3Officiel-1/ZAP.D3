'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene';

interface SplashCanvasProps {
  onComplete: () => void;
}

export function SplashCanvas({ onComplete }: SplashCanvasProps) {
  return (
    <div className="w-full h-full relative bg-white flex items-center justify-center">
      {/* On n'utilise plus Suspense ici pour garantir l'affichage immédiat du Canvas */}
      <Canvas
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance"
        }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#ffffff']} />
        <Scene onComplete={onComplete} />
      </Canvas>
      
      {/* Overlay Texte 2D Fail-safe - Ne bloquera jamais le rendu */}
      <div className="absolute inset-x-0 bottom-20 flex flex-col items-center pointer-events-none">
        <h1 className="text-4xl font-[1000] tracking-[-0.05em] text-neutral-900 mb-2">
          D3 ÉPARGNE<span className="text-primary">.</span>
        </h1>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-300">
          Système Financier Souverain
        </p>
      </div>
    </div>
  );
}
