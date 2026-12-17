'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Scène 1 : L'Éveil
 * - Particules bleues convergentes vers le centre.
 * - Balayage lumineux horizontal.
 * - Ambiance bleu nuit profond.
 */
export function Scene({ onComplete }: { onComplete: () => void }) {
  const particlesRef = useRef<THREE.Points>(null!);
  const lightSweepRef = useRef<THREE.Mesh>(null!);

  // Configuration des particules
  const count = 300;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Position initiale aléatoire dans un large cube
      pos[i * 3] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return pos;
  }, []);

  // Animation de la scène
  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // 1. Animation des particules (Convergence)
    const positionsArray = particlesRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Les particules se déplacent vers (0,0,0) avec une vitesse progressive
      positionsArray[i3] *= 0.985;
      positionsArray[i3 + 1] *= 0.985;
      positionsArray[i3 + 2] *= 0.985;
    }
    particlesRef.current.geometry.attributes.position.needsUpdate = true;

    // 2. Balayage lumineux horizontal
    if (lightSweepRef.current) {
      // Déplacement de gauche à droite
      lightSweepRef.current.position.x = -8 + t * 15;
      // Oscillation légère en Y pour plus de naturel
      lightSweepRef.current.position.y = Math.sin(t * 2) * 0.2;
    }

    // Fin de la Scène 1 après 0.8 seconde (transition vers la suite prévue)
    if (t > 0.8) {
      // Pour l'instant on reste sur la scène pour visualiser, 
      // mais on appelle onComplete si on veut passer à la suite.
      // onComplete(); 
    }
  });

  return (
    <>
      {/* Lumière d'ambiance bleutée */}
      <ambientLight intensity={0.2} color="#4488ff" />
      <pointLight position={[0, 0, 2]} intensity={1} color="#00ffff" />

      {/* Système de Particules */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.03}
          color="#44ccff"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Le balayage lumineux (Lumière Volumétrique simulée) */}
      <mesh ref={lightSweepRef} rotation={[0, 0, Math.PI / 2]}>
        <planeGeometry args={[10, 0.5]} />
        <meshBasicMaterial 
          color="#2244ff"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Lumière directionnelle accompagnant le balayage */}
      <spotLight 
        position={[-5, 0, 2]} 
        angle={0.15} 
        penumbra={1} 
        intensity={2} 
        color="#0066ff" 
      />
    </>
  );
}
