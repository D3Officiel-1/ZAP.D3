'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { Logo } from '@/components/Logo';
import { Stage, STAGE_INDEX } from '../../stage';

/**
 * Anneau de cristal liquide ultra-stylé optimisé pour iPhone.
 */
export function GlassRing({ stage }: { stage: Stage }) {
  const group = useRef<THREE.Group>(null!);
  const ring = useRef<THREE.Mesh>(null!);
  const idx = STAGE_INDEX[stage];

  const isVisible = useMemo(() => idx >= 2 && idx < 5, [idx]);

  useFrame((state, dt) => {
    if (!group.current) return;

    // Transition d'échelle fluide
    let targetScale = 1;
    if (idx < 1) targetScale = 0.001;
    else if (idx === 5) targetScale = 3.5; // Zoom immersif final
    else if (idx >= 2) targetScale = 1.1;

    const s = THREE.MathUtils.damp(group.current.scale.x, targetScale, 3, dt);
    group.current.scale.setScalar(s);

    // Rotation cinématique
    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      state.pointer.x * 0.4 + state.clock.elapsedTime * 0.1,
      2,
      dt
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      state.pointer.y * 0.2,
      2,
      dt
    );

    if (ring.current) {
      ring.current.rotation.z += dt * 0.2;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <group ref={group} scale={0.001}>
        {/* L'Anneau Maître de Cristal */}
        <mesh ref={ring}>
          <torusGeometry args={[2.5, 0.45, 48, 100]} />
          <MeshTransmissionMaterial
            backside
            samples={4} 
            resolution={256}
            thickness={1}
            roughness={0.02}
            ior={1.4}
            chromaticAberration={0.6}
            anisotropy={0.3}
            distortion={0.1}
            distortionScale={0.2}
            temporalDistortion={0.1}
            color="#ffffff"
            attenuationColor="#ffffff"
            attenuationDistance={2}
          />
        </mesh>

        {/* Halo Interne d'Or */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.8, 0.015, 16, 64]} />
          <meshStandardMaterial color="#FF9500" metalness={1} roughness={0.1} emissive="#FF9500" emissiveIntensity={0.5} />
        </mesh>

        {/* Logo Central sécurisé pour React 19 */}
        <Html 
          transform 
          distanceFactor={6} 
          position={[0, 0, 0]} 
          style={{ 
            pointerEvents: 'none',
            display: idx >= 5 ? 'none' : 'block'
          }}
        >
          <div
            style={{
              opacity: isVisible ? 1 : 0,
              filter: isVisible ? 'blur(0px)' : 'blur(15px)',
              transform: `scale(${idx >= 3 ? 1 : 0.8})`,
              transition: 'opacity 1s ease, filter 1s ease, transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <Logo size={80} />
          </div>
        </Html>
      </group>
    </Float>
  );
}
