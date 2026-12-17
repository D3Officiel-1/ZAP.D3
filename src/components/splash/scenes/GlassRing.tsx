'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { Logo } from '@/components/Logo';
import { Stage, STAGE_INDEX } from '../../stage';

/**
 * Cœur de la scène : un anneau de verre optimisé pour mobile.
 * Réduction des samples et de la résolution pour garantir 60fps sur iPhone.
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
    else if (idx === 5) targetScale = 2.8; // Exit zoom plus prononcé
    else if (idx >= 3) targetScale = 1.05;

    const s = THREE.MathUtils.damp(group.current.scale.x, targetScale, 2.4, dt);
    group.current.scale.setScalar(s);

    // Rotation et inclinaison
    const spinTarget = idx < 2 ? Math.PI * 2 : 0;
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, spinTarget, 1.8, dt);
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      state.pointer.x * 0.25, // Réduction de l'amplitude pour mobile
      3,
      dt
    );
    group.current.rotation.z += dt * 0.1;

    if (gold.current) gold.current.rotation.z -= dt * 0.4;
  });

  return (
    <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.3}>
      <group ref={group} scale={0.0001}>
        {/* Anneau de Verre Principal - Optimisé pour Mobile */}
        <mesh>
          <torusGeometry args={[2.1, 0.55, 64, 128]} />
          <MeshTransmissionMaterial
            backside
            samples={3} // Réduit de 6 à 3 pour mobile
            resolution={256} // Réduit de 512 à 256 pour mobile
            thickness={0.8}
            roughness={0.05}
            ior={1.3}
            chromaticAberration={0.5}
            anisotropy={0.2}
            distortion={0.2}
            distortionScale={0.3}
            temporalDistortion={0.05}
            color="#ffffff"
            attenuationColor="#FFE2B8"
            attenuationDistance={5}
          />
        </mesh>

        {/* Anneau d'Or Interne */}
        <mesh ref={gold}>
          <torusGeometry args={[1.38, 0.02, 16, 128]} />
          <meshStandardMaterial color="#C9A24B" metalness={1} roughness={0.2} />
        </mesh>

        {/* Logo Central via HTML Rendu en 3D */}
        <Html 
          transform 
          distanceFactor={6} 
          position={[0, 0, 0]} 
          style={{ 
            pointerEvents: 'none',
            display: idx === 5 ? 'none' : 'block'
          }}
        >
          <div
            style={{
              opacity: isVisible ? 1 : 0,
              filter: isVisible ? 'blur(0px)' : 'blur(12px)',
              transform: `scale(${idx >= 3 ? 1 : 0.75})`,
              transition: 'opacity 0.8s ease, filter 0.8s ease, transform 1s cubic-bezier(0.23,1,0.32,1)',
            }}
          >
            <Logo size={70} />
          </div>
        </Html>
      </group>
    </Float>
  );
}
