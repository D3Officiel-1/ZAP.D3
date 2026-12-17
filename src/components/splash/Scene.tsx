'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Text, MeshTransmissionMaterial, Float } from '@react-three/drei';

/**
 * Scène Splash Screen Cinématique AAA - D3 ÉPARGNE
 * Scène 1 (0-0.8s) : L'Éveil (Convergence particules + balayage)
 * Scène 2 (0.8-1.8s) : Formation du symbole (Cristallisation D3)
 * Scène 3 (1.8-3.0s) : Énergie financière (Anneau orbital + Impulsion)
 * Scène 4 (3.0-4.0s) : Révélation Branding (D3 ÉPARGNE + Slogan)
 * Scène 5 (4.0-5.5s) : Signature Finale & Onde de Transition
 */
export function Scene({ onComplete }: { onComplete: () => void }) {
  const particlesRef = useRef<THREE.Points>(null!);
  const logoGroupRef = useRef<THREE.Group>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);
  const orbitGroupRef = useRef<THREE.Group>(null!);
  const brandingGroupRef = useRef<THREE.Group>(null!);
  const finalWaveRef = useRef<THREE.Mesh>(null!);
  const finalGlowRef = useRef<THREE.PointLight>(null!);
  const sweepLightRef = useRef<THREE.Mesh>(null!);

  const hasCompleted = useRef(false);

  // Configuration des particules de l'éveil (Scène 1)
  const count = 1200;
  const particles = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 10 + Math.random() * 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, []);

  // Particules orbitales (Scène 3)
  const orbitCount = 40;
  const orbitPositions = useMemo(() => {
    const pos = new Float32Array(orbitCount * 3);
    for (let i = 0; i < orbitCount; i++) {
      const angle = (i / orbitCount) * Math.PI * 2;
      pos[i * 3] = Math.cos(angle) * 1.8;
      pos[i * 3 + 1] = Math.sin(angle) * 1.8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }
    return pos;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // --- SCÈNE 1: L'ÉVEIL (0 - 0.8s) ---
    if (particlesRef.current) {
      const pos = particlesRef.current.geometry.attributes.position.array as Float32Array;
      const mat = particlesRef.current.material as THREE.PointsMaterial;
      
      // Convergence ultra-rapide
      const convergence = t < 0.8 ? 0.94 : 0.85;
      for (let i = 0; i < count; i++) {
        pos[i * 3] *= convergence;
        pos[i * 3 + 1] *= convergence;
        pos[i * 3 + 2] *= convergence;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
      
      // Disparition progressive après l'éveil
      if (t > 0.8) mat.opacity = Math.max(0, 0.8 - (t - 0.8) * 3);
    }

    // Balayage lumineux horizontal (Scène 1)
    if (sweepLightRef.current) {
      const sweepT = Math.min(1, t / 0.8);
      sweepLightRef.current.position.x = -10 + sweepT * 20;
      sweepLightRef.current.visible = t < 1.0;
    }

    // --- SCÈNE 2: FORMATION DU SYMBOLE (0.8 - 1.8s) ---
    if (t >= 0.8 && logoGroupRef.current) {
      logoGroupRef.current.visible = true;
      const progress = Math.min(1, (t - 0.8) / 1.0);
      
      if (t < 3.0) {
        logoGroupRef.current.scale.setScalar(0.7 + progress * 0.3);
        logoGroupRef.current.rotation.y = Math.sin(t * 0.4) * 0.15;
      } else if (t < 4.0) {
        // Stabilisation
        logoGroupRef.current.position.y = THREE.MathUtils.lerp(logoGroupRef.current.position.y, 0.4, 0.05);
      } else {
        // SCÈNE 5: Transition finale
        const finalT = Math.min(1, (t - 4.0) / 1.5);
        logoGroupRef.current.scale.setScalar(1 - finalT * 0.5);
        logoGroupRef.current.position.y = 0.4 + finalT * 0.2;
        if (finalGlowRef.current) finalGlowRef.current.intensity = Math.sin(finalT * Math.PI) * 20;
      }
    }

    // --- SCÈNE 3: ÉNERGIE FINANCIÈRE (1.8 - 3.0s) ---
    if (t >= 1.8) {
      if (ringRef.current) {
        ringRef.current.visible = true;
        const ringT = (t - 1.8);
        // Rotation rapide puis stabilisation
        const rotationSpeed = ringT < 0.5 ? 0.2 : 0.02;
        ringRef.current.rotation.z += rotationSpeed;
        (ringRef.current.material as THREE.MeshBasicMaterial).opacity = Math.min(0.5, ringT * 2) * (t < 4 ? 1 : 1 - (t - 4));
      }
      
      if (orbitGroupRef.current) {
        orbitGroupRef.current.visible = true;
        orbitGroupRef.current.rotation.z += 0.03;
        const mat = (orbitGroupRef.current.children[0] as THREE.Points).material as THREE.PointsMaterial;
        mat.opacity = Math.min(0.6, (t - 1.8) * 1.5) * (t < 4 ? 1 : 1 - (t - 4));
      }
    }

    // --- SCÈNE 4: RÉVÉLATION BRANDING (3.0 - 4.0s) ---
    if (t >= 3.0 && brandingGroupRef.current) {
      brandingGroupRef.current.visible = true;
      const brandT = Math.min(1, (t - 3.0) / 1.0);
      
      if (t < 4.0) {
        brandingGroupRef.current.position.y = -0.8 + brandT * 0.2;
        brandingGroupRef.current.children.forEach((child: any) => {
          if (child.isMesh) child.material.opacity = brandT;
        });
      } else {
        // Scène 5: Fondu sortant
        const fadeT = Math.min(1, (t - 4.0) / 1.0);
        brandingGroupRef.current.children.forEach((child: any) => {
          if (child.isMesh) child.material.opacity = 1 - fadeT;
        });
      }
    }

    // --- SCÈNE 5: SIGNATURE FINALE (4.0 - 5.5s) ---
    if (t >= 4.0 && finalWaveRef.current) {
      finalWaveRef.current.visible = true;
      const waveT = (t - 4.0) / 1.5;
      finalWaveRef.current.scale.setScalar(1 + waveT * 15);
      const waveMat = finalWaveRef.current.material as THREE.MeshBasicMaterial;
      waveMat.opacity = (1 - waveT) * 0.4;
      
      // Éclaircissement du fond pour transition dashboard
      state.scene.background = new THREE.Color('#050B18').lerp(new THREE.Color('#ffffff'), waveT * waveT);
    }

    // --- FIN DE LA SÉQUENCE ---
    if (t > 5.8 && !hasCompleted.current) {
      hasCompleted.current = true;
      onComplete();
    }
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[2, 2, 5]} intensity={1.5} color="#0866FF" />
      <pointLight ref={finalGlowRef} position={[0, 0, 1]} intensity={0} color="#44ccff" />

      {/* Scène 1: Particules d'éveil */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={particles} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.025} color="#0866FF" transparent opacity={0.8} blending={THREE.AdditiveBlending} />
      </points>

      {/* Scène 1: Balayage lumineux */}
      <mesh ref={sweepLightRef} rotation={[0, 0, Math.PI / 2]}>
        <planeGeometry args={[12, 0.05]} />
        <meshBasicMaterial color="#0866FF" transparent opacity={0.3} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Scène 2: Logo D3 Cristallin */}
      <group ref={logoGroupRef} visible={false}>
        <Float speed={2.5} rotationIntensity={0.1} floatIntensity={0.2}>
          <Text
            fontSize={1.1}
            font="https://fonts.gstatic.com/s/unbounded/v8/Y4NoZjon9pS733_X8-mZ23mP.woff"
            anchorX="center"
            anchorY="middle"
          >
            D3
            <MeshTransmissionMaterial
              backside
              samples={6}
              thickness={0.4}
              roughness={0.05}
              transmission={1}
              ior={1.25}
              chromaticAberration={0.08}
              color="#0866FF"
              transparent
            />
          </Text>
        </Float>
      </group>

      {/* Scène 3: Énergie Orbitale */}
      <mesh ref={ringRef} visible={false} rotation={[Math.PI / 2.1, 0.1, 0]}>
        <ringGeometry args={[1.7, 1.73, 128]} />
        <meshBasicMaterial color="#0866FF" transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>

      <group ref={orbitGroupRef} visible={false}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={orbitCount} array={orbitPositions} itemSize={3} />
          </bufferGeometry>
          <pointsMaterial size={0.04} color="#44ccff" transparent opacity={0} blending={THREE.AdditiveBlending} />
        </points>
      </group>

      {/* Scène 4: Branding */}
      <group ref={brandingGroupRef} visible={false} position={[0, -0.6, 0]}>
        <Text
          fontSize={0.32}
          font="https://fonts.gstatic.com/s/unbounded/v8/Y4NoZjon9pS733_X8-mZ23mP.woff"
          anchorX="center"
          position={[0, -0.6, 0]}
          letterSpacing={0.15}
        >
          ÉPARGNE
          <meshStandardMaterial color="#ffffff" transparent opacity={0} metalness={0.8} roughness={0.2} />
        </Text>
        <Text
          fontSize={0.09}
          font="https://fonts.gstatic.com/s/manrope/v15/xn7_cKi9G9F_A9P_YVXS.woff"
          anchorX="center"
          position={[0, -0.85, 0]}
          letterSpacing={0.4}
        >
          VOTRE ÉPARGNE, EN MOUVEMENT.
          <meshBasicMaterial color="#0866FF" transparent opacity={0} />
        </Text>
      </group>

      {/* Scène 5: Onde Finale */}
      <mesh ref={finalWaveRef} visible={false} position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.1, 0.14, 128]} />
        <meshBasicMaterial color="#0866FF" transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  );
}

