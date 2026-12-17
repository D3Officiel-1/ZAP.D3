'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Float } from '@react-three/drei';
import * as THREE from 'three';

const SKY = '#65C9FF';
const BLUE = '#168FFF';
const WHITE = '#FFFFFF';
const SOFT_SHADOW = '#EAF8FF';

/**
 * Scène "D3 Wallet"
 * Un portefeuille minimaliste qui s'ouvre pour révéler l'épargne.
 */
export function Scene({ onComplete }: { onComplete: () => void }) {
  const walletGroup = useRef<THREE.Group>(null!);
  const flap = useRef<THREE.Group>(null!);
  const bills = useRef<THREE.Group>(null!);
  const completed = useRef(false);

  // Courbe de lissage personnalisée
  const easeOutBack = (x: number): number => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  const easeInOutCubic = (x: number): number => {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // 1. APPARITION ET REBOND (0 - 0.6s)
    if (t < 0.6) {
      const progress = Math.min(t / 0.6, 1);
      const scale = easeOutBack(progress);
      walletGroup.current.scale.setScalar(scale);
      walletGroup.current.position.y = -0.5 + progress * 0.5;
    } else {
      walletGroup.current.scale.setScalar(1);
      walletGroup.current.position.y = 0;
    }

    // 2. OUVERTURE DU PORTEFEUILLE (0.6 - 1.5s)
    if (t > 0.6 && t < 1.5) {
      const progress = (t - 0.6) / 0.9;
      flap.current.rotation.x = -progress * Math.PI * 0.7;
    } else if (t >= 1.5) {
      flap.current.rotation.x = -Math.PI * 0.7;
    }

    // 3. SORTIE DES BILLETS (1.5 - 2.5s)
    if (t > 1.5 && t < 2.5) {
      const progress = (t - 1.5) / 1.0;
      const eased = easeInOutCubic(progress);
      bills.current.position.y = eased * 1.2;
      bills.current.position.z = -eased * 0.2;
      bills.current.scale.setScalar(0.5 + eased * 0.5);
      bills.current.rotation.x = -eased * 0.2;
    } else if (t >= 2.5) {
      bills.current.position.y = 1.2;
      bills.current.scale.setScalar(1);
    }

    // 4. TRANSITION FINALE (3.5s)
    if (t > 3.8 && !completed.current) {
      completed.current = true;
      onComplete();
    }
  });

  return (
    <>
      <color attach="background" args={['#F7FCFF']} />
      
      {/* Éclairage Studio Doux */}
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 5, 5]} intensity={2} color={WHITE} />
      <pointLight position={[-3, 2, 5]} intensity={1.5} color={SKY} />
      <spotLight position={[0, 10, 0]} angle={0.15} penumbra={1} intensity={2} castShadow />

      <group ref={walletGroup} scale={0}>
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
          
          {/* CORPS DU PORTEFEUILLE (ARRIÈRE) */}
          <mesh position={[0, 0, -0.1]}>
            <RoundedBox args={[2.8, 2.0, 0.2]} radius={0.15} smoothness={4}>
              <meshPhysicalMaterial 
                color={WHITE} 
                roughness={0.1} 
                metalness={0.05}
                clearcoat={1}
              />
            </RoundedBox>
          </mesh>

          {/* INTÉRIEUR BLEU */}
          <mesh position={[0, 0, 0]}>
            <RoundedBox args={[2.6, 1.8, 0.1]} radius={0.1} smoothness={4}>
              <meshBasicMaterial color={SKY} />
            </RoundedBox>
          </mesh>

          {/* BILLETS FCFA */}
          <group ref={bills} position={[0, 0, 0]} scale={0}>
            {[0.3, 0, -0.3].map((x, i) => (
              <group key={i} position={[x, 0, -i * 0.1]} rotation={[0, 0, (i - 1) * 0.15]}>
                {/* Papier du billet */}
                <mesh>
                  <boxGeometry args={[1.2, 0.7, 0.01]} />
                  <meshPhysicalMaterial 
                    color={i === 1 ? WHITE : SKY} 
                    roughness={0.5}
                  />
                </mesh>
                {/* Symbole FCFA simplifié (représenté par une barre) */}
                <mesh position={[0, 0, 0.01]}>
                  <boxGeometry args={[0.4, 0.05, 0.005]} />
                  <meshBasicMaterial color={BLUE} transparent opacity={0.6} />
                </mesh>
              </group>
            ))}
          </group>

          {/* RABAT SUPÉRIEUR (OUVRANT) */}
          <group ref={flap} position={[0, 1.0, 0.1]}>
            <mesh position={[0, -1.0, 0]}>
              <RoundedBox args={[2.8, 2.0, 0.15]} radius={0.15} smoothness={4}>
                <meshPhysicalMaterial 
                  color={WHITE} 
                  roughness={0.1}
                  metalness={0.05}
                  clearcoat={1}
                />
              </RoundedBox>
              
              {/* BOUCLE DU PORTEFEUILLE */}
              <mesh position={[1.0, 0, 0.1]}>
                <cylinderGeometry args={[0.2, 0.2, 0.1, 32]} rotation={[Math.PI / 2, 0, 0]} />
                <meshPhysicalMaterial color={SKY} metalness={0.5} roughness={0.1} />
              </mesh>
            </mesh>
          </group>

        </Float>
      </group>

      {/* Ombre portée douce au sol */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshBasicMaterial color={SOFT_SHADOW} transparent opacity={0.2} />
      </mesh>
    </>
  );
}
