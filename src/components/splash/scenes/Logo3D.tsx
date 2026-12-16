'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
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
    
    const targetScale = scale;
    const currentScale = groupRef.current.scale.x;
    const s = THREE.MathUtils.lerp(currentScale, targetScale, 0.1);
    groupRef.current.scale.set(s, s, s);

    // Opacité gérée via le groupe
    const targetOpacity = visibility;
    const currentOpacity = (groupRef.current.children[0] as any).style?.opacity || 0;
    // Note: On utilise le groupe pour la structure, l'opacité est gérée par le composant Logo via Framer ou CSS
  });

  return (
    <group ref={groupRef}>
      <Float
        speed={2} 
        rotationIntensity={0.5} 
        floatIntensity={0.5}
      >
        <Html
          transform
          distanceFactor={10}
          position={[0, 0, 0]}
          style={{
            transition: 'all 1s cubic-bezier(0.22, 1, 0.36, 1)',
            opacity: visibility,
            transform: `scale(${visibility})`,
            pointerEvents: 'none',
          }}
        >
          <div className="relative">
            {/* Effet de Halo lumineux 3D */}
            <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full scale-150 -z-10" />
            <Logo size={120} />
          </div>
        </Html>
      </Float>
    </group>
  );
}
