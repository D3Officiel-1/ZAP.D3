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
      // Légère inclinaison initiale stable
      walletGroup.current.rotation.x = THREE.MathUtils.lerp(0.15, 0, progress);
    } else {
      walletGroup.current.scale.setScalar(1);
    }

    // 2. OUVERTURE MÉCANIQUE DU RABAT (0.7 - 1.6s)
    // Le pivot est situé précisément en haut du panneau arrière
    if (t > 0.7 && t < 1.6) {
      const progress = (t - 0.7) / 0.9;
      flapGroup.current.rotation.x = -progress * Math.PI * 0.72;
    } else if (t >= 1.6) {
      flapGroup.current.rotation.x = -Math.PI * 0.72;
    }

    // 3. SORTIE ÉLÉGANTE DES BILLETS FCFA (1.6 - 2.8s)
    if (t > 1.6 && t < 2.8) {
      const progress = (t - 1.6) / 1.2;
      const eased = easeInOutCubic(progress);
      
      // Mouvement vertical fluide
      bills.current.position.y = eased * 1.4;
      bills.current.position.z = -eased * 0.15;
      bills.current.scale.setScalar(0.4 + eased * 0.6);
      
      // Animation individuelle des billets pour plus de réalisme
      bills.current.children.forEach((bill, i) => {
        const offset = i * 0.12;
        const individualProgress = Math.max(0, Math.min(1, (progress - offset) / 0.8));
        bill.rotation.x = (i - 1) * 0.08 + Math.sin(t * 1.5 + i) * 0.04;
      });
    } else if (t >= 2.8) {
      bills.current.position.y = 1.4;
      bills.current.scale.setScalar(1);
    }

    // 4. SIGNAL DE FIN (3.8s) - Garantit la durée totale pour EntryPage
    if (t > 3.8 && !completed.current) {
      completed.current = true;
      onComplete();
    }
  });

  return (
    <>
      <color attach="background" args={['#F7FCFF']} />
      
      {/* Éclairage Studio Doux et Premium */}
      <ambientLight intensity={1.4} />
      <directionalLight position={[5, 8, 5]} intensity={1.8} color={WHITE} />
      <pointLight position={[-4, 3, 5]} intensity={1.2} color={SKY} />
      <spotLight position={[0, 12, 0]} angle={0.25} penumbra={1} intensity={2.5} castShadow />

      <group ref={walletGroup} scale={0} position={[0, -0.6, 0]}>
        <Float speed={1.1} rotationIntensity={0.05} floatIntensity={0.2}>
          
          {/* PANNEAU ARRIÈRE DU PORTEFEUILLE */}
          <mesh position={[0, 0, -0.1]}>
            <RoundedBox args={[2.8, 2.0, 0.22]} radius={0.14} smoothness={4}>
              <meshPhysicalMaterial 
                color={WHITE} 
                roughness={0.1} 
                metalness={0.02}
                clearcoat={1}
              />
            </RoundedBox>
          </mesh>

          {/* DOUBLURE INTÉRIEURE (BLEU SKY) */}
          <mesh position={[0, 0, 0.01]}>
            <RoundedBox args={[2.6, 1.85, 0.12]} radius={0.12} smoothness={4}>
              <meshBasicMaterial color={SKY} />
            </RoundedBox>
          </mesh>

          {/* BILLETS DE BANQUE FCFA (DÉPLOIEMENT) */}
          <group ref={bills} position={[0, 0, 0]} scale={0}>
            {[0.35, 0, -0.35].map((x, i) => (
              <group key={i} position={[x, 0, -i * 0.14]} rotation={[0, 0, (i - 1) * 0.1]}>
                {/* Papier du billet */}
                <mesh castShadow>
                  <boxGeometry args={[1.4, 0.78, 0.01]} />
                  <meshPhysicalMaterial 
                    color={i === 1 ? WHITE : '#F0F9FF'} 
                    roughness={0.35}
                    metalness={0.05}
                  />
                </mesh>
                {/* Symbole FCFA Stylisé */}
                <mesh position={[0, 0, 0.01]}>
                  <boxGeometry args={[0.55, 0.045, 0.005]} />
                  <meshBasicMaterial color={BLUE} transparent opacity={0.45} />
                </mesh>
                <mesh position={[0, -0.12, 0.01]}>
                  <boxGeometry args={[0.35, 0.045, 0.005]} />
                  <meshBasicMaterial color={BLUE} transparent opacity={0.3} />
                </mesh>
              </group>
            ))}
          </group>

          {/* RABAT AVEC PIVOT RÉALISTE (HINGE) */}
          <group ref={flapGroup} position={[0, 1.0, 0.12]}>
            {/* Le rabat pivote autour de y=1.0 */}
            <mesh position={[0, -1.0, 0.06]}>
              <RoundedBox args={[2.8, 2.0, 0.12]} radius={0.14} smoothness={4}>
                <meshPhysicalMaterial 
                  color={WHITE} 
                  roughness={0.1}
                  metalness={0.02}
                  clearcoat={1}
                />
              </RoundedBox>
              
              {/* FERMOIR LUXE (MÉTAL SKY) */}
              <mesh position={[0, -0.82, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.16, 0.16, 0.09, 48]} />
                <meshPhysicalMaterial color={SKY} metalness={0.7} roughness={0.08} />
              </mesh>
            </mesh>
          </group>

        </Float>
      </group>

      {/* Ombre de contact douce calibrée */}
      <ContactShadows 
        opacity={0.12} 
        scale={12} 
        blur={2.8} 
        far={4} 
        resolution={512} 
        color="#168FFF" 
        position={[0, -2.6, 0]}
      />
    </>
  );
}
