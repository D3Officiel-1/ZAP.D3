
'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Scene } from './Scene';

export function SplashCanvas({ onComplete }: { onComplete: () => void }) {
  return (
    <div className="w-full h-full relative bg-white flex items-center justify-center overflow-hidden">
      {/* Canvas sans Suspense pour éviter le blocage du rendu */}
      <Canvas
        shadows
        gl={{ 
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          preserveDrawingBuffer: true
        }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#ffffff']} />
        <Scene onComplete={onComplete} />
      </Canvas>
      
      {/* Overlay 2D Typographique (Immédiat) */}
      <div className="absolute inset-x-0 bottom-24 flex flex-col items-center pointer-events-none select-none z-50">
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-4xl font-[1000] tracking-[-0.05em] text-neutral-900">
            D3 ÉPARGNE<span className="text-[#f2b134]">.</span>
          </h1>
          <div className="h-[2px] w-12 bg-[#f2b134] rounded-full" />
          <p className="text-[9px] font-black uppercase tracking-[0.5em] text-neutral-300 ml-1">
            CAPITAL SOUVERAIN
          </p>
        </div>
      </div>
      
      {/* Bordure de coffre stylisée */}
      <div className="absolute inset-0 border-[16px] border-neutral-50/30 pointer-events-none" />
    </div>
  );
}
