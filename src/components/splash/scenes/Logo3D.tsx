'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { Logo } from '@/components/Logo';

interface Logo3DProps {
  stage: string;
}

export function Logo3D({ stage }: Logo3DProps) {
  const groupRef = useRef<THREE.Group>(null!);

  const visibility = useMemo(() => {
    if (stage === 'origin') return 0;
    if (stage === 'reveal') return 0;
    if (stage === 'exit') return 0;
    return 1;
  }, [stage]);

  const scale = useMemo(() => {
    if (stage === 'origin') return 0.2;
    if (stage === 'reveal') return 0.8;
    if (stage === 'exit') return 2.5;
    return 1.2;
  }, [stage]);

  useFrame((state) => {
    if (!groupRef.current) return;
    
    const time = state.clock.getElapsedTime();
    
    // Flottement élégant
    const floatY = Math.sin(time * 1.5) * 0.15;
    const floatRot = Math.cos(time * 0.4) * 0.08;

    const targetScale = scale;
    const currentScale = groupRef.current.scale.x;
    const s = THREE.MathUtils.lerp(currentScale, targetScale, 0.08);
    
    groupRef.current.scale.set(s, s, s);
    groupRef.current.position.y = floatY;
    groupRef.current.rotation.y = floatRot + (state.mouse.x * 0.2);
    groupRef.current.rotation.x = -(state.mouse.y * 0.2);
  });

  return (
    <group ref={groupRef}>
      <Html
        transform
        distanceFactor={8}
        position={[0, 0, 0]}
        style={{
          transition: 'opacity 1.5s cubic-bezier(0.23, 1, 0.32, 1), filter 1.5s ease',
          opacity: visibility,
          filter: visibility === 0 ? 'blur(20px)' : 'blur(0px)',
          pointerEvents: 'none',
        }}
      >
        <div className="relative group">
          {/* Halo d'énergie interne */}
          <div className="absolute inset-0 bg-primary/40 blur-[80px] rounded-full scale-150 -z-10 animate-pulse" />
          <div className="absolute inset-0 bg-white/10 blur-[40px] rounded-full scale-110 -z-10" />
          
          {/* Logo avec réflexion simulée */}
          <div className="relative transform transition-transform duration-700 hover:scale-105">
            <Logo size={140} />
            <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent pointer-events-none rounded-3xl" />
          </div>
        </div>
      </Html>
    </group>
  );
}
