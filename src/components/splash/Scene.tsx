'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Float, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const SKY = '#65C9FF';
const BLUE = '#168FFF';
const WHITE = '#FFFFFF';

/**
 * Scène "D3 Wallet" Premium
 * Un portefeuille minimaliste qui s'ouvre avec une mécanique réaliste.
 */
export function Scene({ onComplete }: { onComplete: () => void }) {
  const walletGroup = useRef<THREE.Group>(null!);
  const flapGroup = useRef<THREE.Group>(null!);
  const bills = useRef<THREE.Group>(null!);
  const completed = useRef(false);

  // Fonctions de lissage (Easing)
  const easeOutBack = (x: number): number => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  const easeInOutCubic = (x: number): number => {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    
    // 1. APPARITION ET REBOND (0 - 0.7s)
    if (t < 0.7) {
      const progress = Math.min(t / 0.7, 1);
      const scale = easeOutBack(progress);
      walletGroup.current.scale.setScalar(scale);
      // Légère inclinaison initiale
      walletGroup.current.rotation.x = THREE.MathUtils.lerp(0.2, 0, progress);
    } else {
      walletGroup.current.scale.setScalar(1);
    }

    // 2. OUVERTURE RÉALISTE DU RABAT (0.7 - 1.6s)
    // Le pivot est situé en haut du panneau arrière (y = 1.0)
    if (t > 0.7 && t < 1.6) {
      const progress = (t - 0.7) / 0.9;
      flapGroup.current.rotation.x = -progress * Math.PI * 0.75;
    } else if (t >= 1.6) {
      flapGroup.current.rotation.x = -Math.PI * 0.75;
    }

    // 3. SORTIE DES BILLETS FCFA (1.6 - 2.8s)
    if (t > 1.6 && t < 2.8) {
      const progress = (t - 1.6) / 1.2;
      const eased = easeInOutCubic(progress);
      bills.current.position.y = eased * 1.35;
      bills.current.position.z = -eased * 0.15;
      bills.current.scale.setScalar(0.4 + eased * 0.6);
      
      // Animation individuelle des billets (staggered)
      bills.current.children.forEach((bill, i) => {
        const offset = i * 0.15;
        const individualProgress = Math.max(0, Math.min(1, (progress - offset) / 0.8));
        bill.rotation.x = (i - 1) * 0.1 + Math.sin(t * 2 + i) * 0.05;
      });
    } else if (t >= 2.8) {
      bills.current.position.y = 1.35;
      bills.current.scale.setScalar(1);
    }

    // 4. SIGNAL DE FIN (3.8s)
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
      <directionalLight position={[5, 10, 5]} intensity={1.5} color={WHITE} />
      <pointLight position={[-3, 2, 5]} intensity={1.0} color={SKY} />
      <spotLight position={[0, 15, 0]} angle={0.3} penumbra={1} intensity={2} castShadow />

      <group ref={walletGroup} scale={0} position={[0, -0.5, 0]}>
        <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.3}>
          
          {/* CORPS DU PORTEFEUILLE (PANNEAU ARRIÈRE) */}
          <mesh position={[0, 0, -0.1]}>
            <RoundedBox args={[2.8, 2.0, 0.2]} radius={0.12} smoothness={4}>
              <meshPhysicalMaterial 
                color={WHITE} 
                roughness={0.15} 
                metalness={0.05}
                clearcoat={1}
              />
            </RoundedBox>
          </mesh>

          {/* DOUBLURE INTÉRIEURE BLEU CIEL */}
          <mesh position={[0, 0, 0]}>
            <RoundedBox args={[2.6, 1.8, 0.12]} radius={0.1} smoothness={4}>
              <meshBasicMaterial color={SKY} />
            </RoundedBox>
          </mesh>

          {/* BILLET DE BANQUE FCFA */}
          <group ref={bills} position={[0, 0, 0]} scale={0}>
            {[0.3, 0, -0.3].map((x, i) => (
              <group key={i} position={[x, 0, -i * 0.12]} rotation={[0, 0, (i - 1) * 0.12]}>
                {/* Papier du billet */}
                <mesh castShadow>
                  <boxGeometry args={[1.3, 0.75, 0.01]} />
                  <meshPhysicalMaterial 
                    color={i === 1 ? WHITE : '#EBF8FF'} 
                    roughness={0.4}
                  />
                </mesh>
                {/* Symbole FCFA épuré */}
                <mesh position={[0, 0, 0.01]}>
                  <boxGeometry args={[0.5, 0.04, 0.005]} />
                  <meshBasicMaterial color={BLUE} transparent opacity={0.5} />
                </mesh>
                <mesh position={[0, -0.1, 0.01]}>
                  <boxGeometry args={[0.3, 0.04, 0.005]} />
                  <meshBasicMaterial color={BLUE} transparent opacity={0.3} />
                </mesh>
              </group>
            ))}
          </group>

          {/* MÉCANIQUE DU RABAT (HINGE LOGIC) */}
          <group ref={flapGroup} position={[0, 1.0, 0.1]}>
            {/* Le rabat est un enfant du pivot situé en haut [0, 1, 0.1] */}
            <mesh position={[0, -1.0, 0.05]}>
              <RoundedBox args={[2.8, 2.0, 0.12]} radius={0.12} smoothness={4}>
                <meshPhysicalMaterial 
                  color={WHITE} 
                  roughness={0.15}
                  metalness={0.05}
                  clearcoat={1}
                />
              </RoundedBox>
              
              {/* FERMOIR MÉTALLIQUE */}
              <mesh position={[0, -0.85, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.15, 0.15, 0.08, 32]} />
                <meshPhysicalMaterial color={SKY} metalness={0.6} roughness={0.1} />
              </mesh>
            </mesh>
          </group>

        </Float>
      </group>

      {/* Ombres de contact douces au sol */}
      <ContactShadows 
        opacity={0.15} 
        scale={10} 
        blur={2.5} 
        far={4.5} 
        resolution={256} 
        color="#168FFF" 
        position={[0, -2.5, 0]}
      />
    </>
  );
}
