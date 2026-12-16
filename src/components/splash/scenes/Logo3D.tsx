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
    if (stage === 'exit') return 0;
    return 1;
  }, [stage]);

  const scale = useMemo(() => {
    if (stage === 'origin') return 0.5;
    if (stage === 'reveal') return 1.1;
    return 1.0;
  }, [stage]);

  useFrame((state) => {
    if (!groupRef.current) return;
    
    // Animation de flottement manuelle pour plus de stabilité avec React 19
    const time = state.clock.getElapsedTime();
    const floatY = Math.sin(time * 2) * 0.1;
    const floatRot = Math.cos(time * 0.5) * 0.05;

    const targetScale = scale;
    const currentScale = groupRef.current.scale.x;
    const s = THREE.MathUtils.lerp(currentScale, targetScale, 0.1);
    
    groupRef.current.scale.set(s, s, s);
    groupRef.current.position.y = floatY;
    groupRef.current.rotation.y = floatRot;
  });

  return (
    <group ref={groupRef}>
      {/* 
        On garde l'élément Html stable. 
        L'utilisation de transform est gardée car elle est gérée par Drei, 
        mais on s'assure que le style est piloté par la prop visibility.
      */}
      <Html
        transform
        distanceFactor={10}
        position={[0, 0, 0]}
        style={{
          transition: 'opacity 1s cubic-bezier(0.22, 1, 0.36, 1)',
          opacity: visibility,
          pointerEvents: 'none',
        }}
      >
        <div className="relative">
          {/* Effet de Halo lumineux 3D */}
          <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full scale-150 -z-10" />
          <Logo size={120} />
        </div>
      </Html>
    </group>
  );
}
