'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { Logo } from '@/components/Logo';
import { Stage, STAGE_INDEX } from '../../stage';

/**
 * Cœur de la scène : un anneau de verre (transmission + aberration chromatique)
 * qui réfracte les particules, un filet d'or intérieur et le logo en son centre.
 */
export function GlassRing({ stage }: { stage: Stage }) {
  const group = useRef<THREE.Group>(null!);
  const gold = useRef<THREE.Mesh>(null!);
  const idx = STAGE_INDEX[stage];

  useFrame((state, dt) => {
    if (!group.current) return;

    const target = idx < 2 ? 0.0001 : idx === 5 ? 2.6 : idx >= 3 ? 1.05 : 1;
    const s = THREE.MathUtils.damp(group.current.scale.x, target, 2.4, dt);
    group.current.scale.setScalar(s);

    // Rotation d'entrée spectaculaire puis stabilisation face caméra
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
        {/* Anneau de verre */}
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

        {/* Filet d'or */}
        <mesh ref={gold}>
          <torusGeometry args={[1.38, 0.022, 24, 256]} />
          <meshStandardMaterial color="#C9A24B" metalness={1} roughness={0.18} />
        </mesh>

        {/* Filet orange fin */}
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[1.18, 0.008, 16, 256]} />
          <meshBasicMaterial color="#FF9500" />
        </mesh>

        {/* Logo au centre */}
        <Html transform distanceFactor={6} position={[0, 0, 0]} style={{ pointerEvents: 'none' }}>
          <div
            style={{
              opacity: idx >= 3 && idx < 5 ? 1 : 0,
              filter: idx >= 3 && idx < 5 ? 'blur(0px)' : 'blur(14px)',
              transform: `scale(${idx >= 3 ? 1 : 0.7})`,
              transition: 'all 1.2s cubic-bezier(0.23,1,0.32,1)',
            }}
          >
            <Logo size={72} />
          </div>
        </Html>
      </group>
    </Float>
  );
}
