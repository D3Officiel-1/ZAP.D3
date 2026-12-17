'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Text, MeshTransmissionMaterial, Float } from '@react-three/drei';

/**
 * Scène Splash Screen Cinématique Complète
 * Scène 1 (0-0.8s) : L'Éveil
 * Scène 2 (0.8-1.8s) : La formation du symbole
 * Scène 3 (1.8-3.0s) : L'énergie financière
 * Scène 4 (3.0-4.0s) : Révélation de la marque (Branding)
 */
export function Scene({ onComplete }: { onComplete: () => void }) {
  const particlesRef = useRef<THREE.Points>(null!);
  const logoGroupRef = useRef<THREE.Group>(null!);
  const lightSweepRef = useRef<THREE.Mesh>(null!);
  const reflectionLightRef = useRef<THREE.SpotLight>(null!);
  
  // Refs Scène 3
  const ringRef = useRef<THREE.Mesh>(null!);
  const pulseRef = useRef<THREE.Mesh>(null!);
  const orbitGroupRef = useRef<THREE.Group>(null!);

  // Refs Scène 4 (Branding)
  const brandingGroupRef = useRef<THREE.Group>(null!);
  const brandTextRef = useRef<any>(null!);
  const sloganTextRef = useRef<any>(null!);

  const hasCompleted = useRef(false);

  // Configuration des particules initiales (Scène 1)
  const count = 1000;
  const particles = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 8 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);
    }
    return pos;
  }, []);

  // Configuration des particules orbitales (Scène 3)
  const orbitCount = 50;
  const orbitParticles = useMemo(() => {
    const pos = new Float32Array(orbitCount * 3);
    for (let i = 0; i < orbitCount; i++) {
      const angle = (i / orbitCount) * Math.PI * 2;
      pos[i * 3] = Math.cos(angle) * 1.6;
      pos[i * 3 + 1] = Math.sin(angle) * 1.6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
    }
    return pos;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // --- SCÈNE 1 & 2: CONVERGENCE DES PARTICULES ---
    if (particlesRef.current) {
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      const material = particlesRef.current.material as THREE.PointsMaterial;
      const convergenceSpeed = t < 0.8 ? 0.97 : 0.94;
      
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        positions[i3] *= convergenceSpeed;
        positions[i3 + 1] *= convergenceSpeed;
        positions[i3 + 2] *= convergenceSpeed;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
      if (t > 0.8) material.opacity = Math.max(0, 0.8 - (t - 0.8) * 1.5);
    }

    // --- SCÈNE 1: BALAYAGE LUMINEUX ---
    if (lightSweepRef.current && t < 1.0) {
      lightSweepRef.current.position.x = -10 + t * 20;
      const sweepMaterial = lightSweepRef.current.material as THREE.MeshBasicMaterial;
      sweepMaterial.opacity = Math.max(0, 0.3 - (t - 0.5));
    }

    // --- SCÈNE 2: MATÉRIALISATION DU LOGO ---
    if (t >= 0.8) {
      if (logoGroupRef.current) {
        logoGroupRef.current.visible = true;
        const progress = Math.min(1, (t - 0.8) / 1.0);
        
        // Stabilisation progressive (Scène 4)
        if (t >= 3.0) {
          logoGroupRef.current.scale.setScalar(1.0);
          logoGroupRef.current.rotation.y = THREE.MathUtils.lerp(logoGroupRef.current.rotation.y, 0, 0.1);
          logoGroupRef.current.position.y = THREE.MathUtils.lerp(logoGroupRef.current.position.y, 0.4, 0.05);
        } else {
          logoGroupRef.current.scale.setScalar(0.9 + progress * 0.1);
          logoGroupRef.current.rotation.y = Math.sin(t * 0.8) * 0.15;
        }
      }

      if (reflectionLightRef.current && t <= 1.8) {
        reflectionLightRef.current.intensity = 5 * Math.sin((t - 0.8) * Math.PI);
        reflectionLightRef.current.position.x = -5 + (t - 0.8) * 10;
      }
    }

    // --- SCÈNE 3: ÉNERGIE FINANCIÈRE (1.8s - 3.0s) ---
    if (t >= 1.8) {
      // Anneau lumineux orbital
      if (ringRef.current) {
        if (t < 3.0) {
          ringRef.current.visible = true;
          const ringT = t - 1.8;
          const rotSpeed = Math.max(0.01, 0.15 - ringT * 0.05);
          ringRef.current.rotation.z += rotSpeed;
          const ringMat = ringRef.current.material as THREE.MeshBasicMaterial;
          ringMat.opacity = Math.min(0.8, ringT * 1.5);
        } else {
          // Disparition progressive de l'anneau (Scène 4)
          const fadeOut = Math.max(0, 1 - (t - 3.0) * 2);
          (ringRef.current.material as THREE.MeshBasicMaterial).opacity = fadeOut * 0.8;
          if (fadeOut === 0) ringRef.current.visible = false;
        }
      }

      // Particules en orbite
      if (orbitGroupRef.current) {
        orbitGroupRef.current.visible = true;
        orbitGroupRef.current.rotation.z += 0.015;
        const orbitMat = (orbitGroupRef.current.children[0] as THREE.Points).material as THREE.PointsMaterial;
        if (t < 3.0) {
          orbitMat.opacity = Math.min(0.6, (t - 1.8) * 1.2);
        } else {
          orbitMat.opacity = Math.max(0, 0.6 - (t - 3.0) * 1.5);
        }
      }

      // Impulsion lumineuse centrale (Pulse)
      if (pulseRef.current && t >= 2.2 && t <= 2.8) {
        pulseRef.current.visible = true;
        const pulseT = (t - 2.2) / 0.6;
        pulseRef.current.scale.setScalar(pulseT * 5);
        const pulseMat = pulseRef.current.material as THREE.MeshBasicMaterial;
        pulseMat.opacity = (1 - pulseT) * 0.4;
      } else if (pulseRef.current) {
        pulseRef.current.visible = false;
      }
    }

    // --- SCÈNE 4: RÉVÉLATION DE LA MARQUE (3.0s - 4.5s) ---
    if (t >= 3.0) {
      if (brandingGroupRef.current) {
        brandingGroupRef.current.visible = true;
        const brandingT = Math.min(1, (t - 3.0) / 1.0);
        
        // Mouvement vertical et opacité
        brandingGroupRef.current.position.y = -0.5 + brandingT * 0.3;
        
        if (brandTextRef.current) brandTextRef.current.fillOpacity = brandingT;
        if (sloganTextRef.current) sloganTextRef.current.fillOpacity = brandingT * 0.6;

        // Reflet sur les lettres
        if (reflectionLightRef.current) {
          reflectionLightRef.current.visible = true;
          reflectionLightRef.current.intensity = 2;
          reflectionLightRef.current.position.x = -8 + (t - 3.0) * 16;
          reflectionLightRef.current.position.y = -0.2;
        }
      }
    }

    // --- FINALISATION ---
    if (t > 5.0 && !hasCompleted.current) {
      hasCompleted.current = true;
      onComplete();
    }
  });

  return (
    <>
      <ambientLight intensity={0.4} color="#4488ff" />
      <pointLight position={[0, 0, 5]} intensity={0.8} color="#00ffff" />
      
      {/* Reflet Mobile Scène 2 & 4 */}
      <spotLight
        ref={reflectionLightRef}
        position={[-5, 2, 2]}
        angle={0.4}
        penumbra={1}
        intensity={0}
        color="#ffffff"
      />

      {/* Particules initiales */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={particles} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.035} color="#44ccff" transparent opacity={0.8} blending={THREE.AdditiveBlending} sizeAttenuation />
      </points>

      {/* Logo Cristal D3 */}
      <group ref={logoGroupRef} visible={false}>
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
          <Text
            fontSize={1.4}
            font="https://fonts.gstatic.com/s/unbounded/v8/Y4NoZjon9pS733_X8-mZ23mP.woff"
            anchorX="center"
            anchorY="middle"
            letterSpacing={-0.05}
          >
            D3
            <MeshTransmissionMaterial
              backside
              samples={10}
              thickness={0.6}
              roughness={0.1}
              transmission={1}
              ior={1.25}
              chromaticAberration={0.04}
              anisotropy={0.1}
              color="#44ccff"
            />
          </Text>
        </Float>
      </group>

      {/* Scène 4: Branding (Nom + Slogan) */}
      <group ref={brandingGroupRef} visible={false} position={[0, -0.5, 0]}>
        <Text
          ref={brandTextRef}
          fontSize={0.45}
          font="https://fonts.gstatic.com/s/unbounded/v8/Y4NoZjon9pS733_X8-mZ23mP.woff"
          anchorX="center"
          position={[0, -0.8, 0]}
          letterSpacing={0.1}
          fillOpacity={0}
        >
          ÉPARGNE
          <meshStandardMaterial color="#ffffff" metalness={0.8} roughness={0.2} />
        </Text>
        <Text
          ref={sloganTextRef}
          fontSize={0.12}
          font="https://fonts.gstatic.com/s/manrope/v15/xn7_cKi9G9F_A9P_YVXS.woff"
          anchorX="center"
          position={[0, -1.1, 0]}
          letterSpacing={0.4}
          fillOpacity={0}
        >
          VOTRE ÉPARGNE, EN MOUVEMENT.
          <meshStandardMaterial color="#44ccff" />
        </Text>
      </group>

      {/* Scène 3: Anneau orbital */}
      <mesh ref={ringRef} visible={false} position={[0, 0.4, 0.1]} rotation={[Math.PI / 2.5, 0, 0]}>
        <ringGeometry args={[1.5, 1.55, 64]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Scène 3: Particules en orbite */}
      <group ref={orbitGroupRef} visible={false} position={[0, 0.4, 0]}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={orbitCount} array={orbitParticles} itemSize={3} />
          </bufferGeometry>
          <pointsMaterial size={0.05} color="#00ffff" transparent opacity={0} blending={THREE.AdditiveBlending} />
        </points>
      </group>

      {/* Scène 3: Impulsion centrale */}
      <mesh ref={pulseRef} visible={false} position={[0, 0.4, 0]}>
        <ringGeometry args={[0, 1, 64]} />
        <meshBasicMaterial color="#44ccff" transparent opacity={0} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Scène 1: Balayage lumineux */}
      <mesh ref={lightSweepRef} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 1]}>
        <planeGeometry args={[15, 0.2]} />
        <meshBasicMaterial color="#2266ff" transparent opacity={0} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}
