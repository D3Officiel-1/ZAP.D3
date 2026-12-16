
'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';

type Stage = 'origin' | 'reveal' | 'identity' | 'signature' | 'ready' | 'exit';

interface ParticlesProps {
  count?: number;
  stage: Stage;
}

function Particles({ count = 2000, stage }: ParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null!);

  // Initialisation stable des positions
  const particles = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const target = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Position d'origine (éparpillée)
      pos[i3] = (Math.random() - 0.5) * 10;
      pos[i3 + 1] = (Math.random() - 0.5) * 10;
      pos[i3 + 2] = (Math.random() - 0.5) * 10;

      // Position cible (Sphère de 1.5 de rayon)
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;
      const radius = 1.5;

      target[i3] = radius * Math.cos(theta) * Math.sin(phi);
      target[i3 + 1] = radius * Math.sin(theta) * Math.sin(phi);
      target[i3 + 2] = radius * Math.cos(phi);
    }
    return { pos, target };
  }, [count]);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(particles.pos), 3));
    return g;
  }, [particles]);

  useFrame((state) => {
    if (!geo.attributes.position) return;
    
    const positions = geo.attributes.position.array as Float32Array;
    const time = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      const currentX = positions[i3];
      const currentY = positions[i3 + 1];
      const currentZ = positions[i3 + 2];

      const targetX = particles.target[i3];
      const targetY = particles.target[i3 + 1];
      const targetZ = particles.target[i3 + 2];

      // Transition basée sur le stage
      if (stage === 'origin') {
        // Mouvement flottant léger
        positions[i3] += Math.sin(time + i) * 0.002;
        positions[i3 + 1] += Math.cos(time + i) * 0.002;
      } else {
        // Convergence vers la sphère
        const lerpFactor = stage === 'reveal' ? 0.05 : 0.1;
        positions[i3] += (targetX - currentX) * lerpFactor;
        positions[i3 + 1] += (targetY - currentY) * lerpFactor;
        positions[i3 + 2] += (targetZ - currentZ) * lerpFactor;

        // Ajouter un peu de vibration d'énergie
        if (stage !== 'exit') {
            positions[i3] += (Math.random() - 0.5) * 0.01;
            positions[i3 + 1] += (Math.random() - 0.5) * 0.01;
            positions[i3 + 2] += (Math.random() - 0.5) * 0.01;
        }
      }

      // Expansion finale
      if (stage === 'exit') {
        positions[i3] *= 1.1;
        positions[i3 + 1] *= 1.1;
        positions[i3 + 2] *= 1.1;
      }
    }
    
    geo.attributes.position.needsUpdate = true;
    pointsRef.current.rotation.y += 0.005;
    pointsRef.current.rotation.z += 0.002;
  });

  return (
    <points ref={pointsRef} geometry={geo}>
      <pointsMaterial
        size={0.035}
        color="#FF9500"
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export function SplashCanvas({ stage }: { stage: Stage }) {
  return (
    <div className="absolute inset-0 z-0 bg-white dark:bg-neutral-950 transition-colors duration-700">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#ffffff']} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        
        <Particles count={1500} stage={stage} />

        <EffectComposer disableNormalPass>
          <Bloom 
            intensity={1.5} 
            luminanceThreshold={0.1} 
            luminanceSmoothing={0.9} 
            mipmapBlur 
          />
        </EffectComposer>
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/20 to-white dark:via-neutral-950/20 dark:to-neutral-950 pointer-events-none" />
    </div>
  );
}
