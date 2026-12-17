'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { Logo } from '@/components/Logo';
import { Stage, STAGE_INDEX } from '../../stage';

/**
 * Cœur de la scène : un anneau de verre avec le logo D3 ÉPARGNE
 */
export function GlassRing({ stage }: { stage: Stage }) {
  const group = useRef<THREE.Group>(null!);
  const gold = useRef<THREE.Mesh>(null!);
  const idx = STAGE_INDEX[stage];

  // Calculer la visibilité de manière stable
  const isVisible = useMemo(() => idx >= 3 && idx < 5, [idx]);

  useFrame((state, dt) => {
    if (!group.current) return;

    // Échelle dynamique selon l'étape
    let targetScale = 1;
    if (idx < 2) targetScale = 0.0001;
    else if (idx === 5) targetScale = 2.6; // Exit zoom
    else if (idx >= 3) targetScale = 1.05;

    const s = THREE.MathUtils.damp(group.current.scale.x, targetScale, 2.4, dt);
    group.current.scale.setScalar(s);

    // Rotation et inclinaison
    const spinTarget = idx < 2 ? Math.PI * 2 : 0;
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, spinTarget, 1.8, dt);
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      state.pointer.x * 0.35,
      3,
      dt
    );
    group.current.rotation.z += dt * 0.12;

    if (gold.current) gold.current.rotation.z -= dt * 0.5;
  });

  return (
    <Float speed={1.3} rotationIntensity={0.12} floatIntensity={0.35}>
      <group ref={group} scale={0.0001}>
        {/* Anneau de Verre Principal */}
        <mesh>
          <torusGeometry args={[2.1, 0.55, 96, 256]} />
          <MeshTransmissionMaterial
            backside
            samples={6}
            resolution={512}
            thickness={0.9}
            roughness={0.04}
            ior={1.35}
            chromaticAberration={0.7}
            anisotropy={0.3}
            distortion={0.25}
            distortionScale={0.4}
            temporalDistortion={0.08}
            color="#ffffff"
            attenuationColor="#FFE2B8"
            attenuationDistance={4}
          />
        </mesh>

        {/* Anneau d'Or Interne */}
        <mesh ref={gold}>
          <torusGeometry args={[1.38, 0.022, 24, 256]} />
          <meshStandardMaterial color="#C9A24B" metalness={1} roughness={0.18} />
        </mesh>

        {/* Logo Central via HTML Rendu en 3D */}
        <Html 
          transform 
          distanceFactor={6} 
          position={[0, 0, 0]} 
          style={{ 
            pointerEvents: 'none',
            // Empêcher les rendus inutiles pendant l'exit
            display: idx === 5 ? 'none' : 'block'
          }}
        >
          <div
            style={{
              opacity: isVisible ? 1 : 0,
              filter: isVisible ? 'blur(0px)' : 'blur(14px)',
              transform: `scale(${idx >= 3 ? 1 : 0.7})`,
              transition: 'opacity 1s ease, filter 1s ease, transform 1.2s cubic-bezier(0.23,1,0.32,1)',
            }}
          >
            <Logo size={72} />
          </div>
        </Html>
      </group>
    </Float>
  );
}
