'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Text, MeshTransmissionMaterial, Float } from '@react-three/drei';

/**
 * Scène Splash Screen Cinématique AAA - D3 ÉPARGNE
 * Scène 1 (0-0.8s) : L'Éveil
 * Scène 2 (0.8-1.8s) : Formation du symbole cristallin
 * Scène 3 (1.8-3.0s) : Énergie financière (Orbitale)
 * Scène 4 (3.0-4.0s) : Révélation Branding
 * Scène 5 (4.0-5.0s) : Signature Finale & Onde de Transition
 */
export function Scene({ onComplete }: { onComplete: () => void }) {
  const particlesRef = useRef<THREE.Points>(null!);
  const logoGroupRef = useRef<THREE.Group>(null!);
  const lightSweepRef = useRef<THREE.Mesh>(null!);
  const reflectionLightRef = useRef<THREE.SpotLight>(null!);
  
  // Scène 3 & 4 Refs
  const ringRef = useRef<THREE.Mesh>(null!);
  const pulseRef = useRef<THREE.Mesh>(null!);
  const orbitGroupRef = useRef<THREE.Group>(null!);
  const brandingGroupRef = useRef<THREE.Group>(null!);
  const brandTextRef = useRef<any>(null!);
  const sloganTextRef = useRef<any>(null!);

  // Scène 5 Refs (Signature Finale)
  const finalWaveRef = useRef<THREE.Mesh>(null!);
  const finalGlowRef = useRef<THREE.PointLight>(null!);

  const hasCompleted = useRef(false);

  // Particules Scène 1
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

  // Particules Scène 3
  const orbitCount = 60;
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

    // --- SCÈNE 1 & 2: CONVERGENCE & LOGO ---
    if (particlesRef.current) {
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      const material = particlesRef.current.material as THREE.PointsMaterial;
      const convergenceSpeed = t < 0.8 ? 0.96 : 0.92;
      
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        positions[i3] *= convergenceSpeed;
        positions[i3 + 1] *= convergenceSpeed;
        positions[i3 + 2] *= convergenceSpeed;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
      if (t > 0.8) material.opacity = Math.max(0, 0.8 - (t - 0.8) * 2);
    }

    if (t >= 0.8 && logoGroupRef.current) {
      logoGroupRef.current.visible = true;
      const progress = Math.min(1, (t - 0.8) / 1.0);
      
      if (t < 3.0) {
        logoGroupRef.current.scale.setScalar(0.85 + progress * 0.15);
        logoGroupRef.current.rotation.y = Math.sin(t * 0.5) * 0.2;
      } else if (t < 4.0) {
        logoGroupRef.current.position.y = THREE.MathUtils.lerp(logoGroupRef.current.position.y, 0.5, 0.05);
        logoGroupRef.current.rotation.y = THREE.MathUtils.lerp(logoGroupRef.current.rotation.y, 0, 0.1);
      } else {
        // SCÈNE 5: Impulsion et fondu final
        const finalT = Math.min(1, (t - 4.0) / 1.0);
        const pulse = 1 + Math.sin(finalT * Math.PI) * 0.1;
        logoGroupRef.current.scale.setScalar(pulse * (1 - finalT));
        if (finalGlowRef.current) finalGlowRef.current.intensity = Math.sin(finalT * Math.PI) * 15;
      }
    }

    // --- SCÈNE 3: ÉNERGIE ORBITALE ---
    if (t >= 1.8 && t < 4.0) {
      if (ringRef.current) {
        ringRef.current.visible = true;
        ringRef.current.rotation.z += 0.05;
        (ringRef.current.material as THREE.MeshBasicMaterial).opacity = Math.min(0.6, (t - 1.8) * 2);
      }
      if (orbitGroupRef.current) {
        orbitGroupRef.current.visible = true;
        orbitGroupRef.current.rotation.z += 0.02;
        const mat = (orbitGroupRef.current.children[0] as THREE.Points).material as THREE.PointsMaterial;
        mat.opacity = Math.min(0.6, (t - 1.8) * 1.5);
      }
    } else {
      if (ringRef.current) (ringRef.current.material as THREE.MeshBasicMaterial).opacity *= 0.8;
      if (orbitGroupRef.current) {
         const mat = (orbitGroupRef.current.children[0] as THREE.Points).material as THREE.PointsMaterial;
         mat.opacity *= 0.8;
      }
    }

    // --- SCÈNE 4: BRANDING ---
    if (t >= 3.0) {
      if (brandingGroupRef.current) {
        brandingGroupRef.current.visible = true;
        const brandT = Math.min(1, (t - 3.0) / 1.0);
        
        if (t < 4.0) {
          brandingGroupRef.current.position.y = -0.6 + brandT * 0.2;
          if (brandTextRef.current) brandTextRef.current.fillOpacity = brandT;
          if (sloganTextRef.current) sloganTextRef.current.fillOpacity = brandT * 0.7;
        } else {
          // SCÈNE 5: Fondu branding
          const finalT = Math.min(1, (t - 4.0) / 1.0);
          if (brandTextRef.current) brandTextRef.current.fillOpacity = 1 - finalT;
          if (sloganTextRef.current) sloganTextRef.current.fillOpacity = (1 - finalT) * 0.7;
        }
      }
    }

    // --- SCÈNE 5: ONDE CIRCULAIRE FINALE ---
    if (t >= 4.0 && finalWaveRef.current) {
      finalWaveRef.current.visible = true;
      const waveT = (t - 4.0) / 1.0;
      finalWaveRef.current.scale.setScalar(1 + waveT * 12);
      const waveMat = finalWaveRef.current.material as THREE.MeshBasicMaterial;
      waveMat.opacity = (1 - waveT) * 0.4;
      
      // Éclaircissement du fond
      state.scene.background = new THREE.Color('#050B18').lerp(new THREE.Color('#0A1528'), waveT * 0.5);
    }

    // --- FINALISATION ---
    if (t > 5.0 && !hasCompleted.current) {
      hasCompleted.current = true;
      onComplete();
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 2, 5]} intensity={1.5} color="#44ccff" />
      <pointLight ref={finalGlowRef} position={[0, 0.5, 1]} intensity={0} color="#00ffff" />
      
      <spotLight
        ref={reflectionLightRef}
        position={[-5, 2, 2]}
        angle={0.4}
        penumbra={1}
        intensity={2}
        color="#ffffff"
      />

      {/* Particules initiales */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={particles} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.03} color="#44ccff" transparent opacity={0.8} blending={THREE.AdditiveBlending} />
      </points>

      {/* Logo Cristal D3 */}
      <group ref={logoGroupRef} visible={false} position={[0, 0, 0]}>
        <Float speed={2} rotationIntensity={0.1} floatIntensity={0.4}>
          <Text
            fontSize={1.2}
            font="https://fonts.gstatic.com/s/unbounded/v8/Y4NoZjon9pS733_X8-mZ23mP.woff"
            anchorX="center"
            anchorY="middle"
          >
            D3
            <MeshTransmissionMaterial
              backside
              samples={8}
              thickness={0.5}
              roughness={0.1}
              transmission={1}
              ior={1.2}
              chromaticAberration={0.05}
              color="#44ccff"
            />
          </Text>
        </Float>
      </group>

      {/* Branding */}
      <group ref={brandingGroupRef} visible={false} position={[0, -0.6, 0]}>
        <Text
          ref={brandTextRef}
          fontSize={0.4}
          font="https://fonts.gstatic.com/s/unbounded/v8/Y4NoZjon9pS733_X8-mZ23mP.woff"
          anchorX="center"
          position={[0, -0.7, 0]}
          letterSpacing={0.1}
          fillOpacity={0}
        >
          ÉPARGNE
          <meshStandardMaterial color="#ffffff" metalness={0.9} roughness={0.1} />
        </Text>
        <Text
          ref={sloganTextRef}
          fontSize={0.11}
          font="https://fonts.gstatic.com/s/manrope/v15/xn7_cKi9G9F_A9P_YVXS.woff"
          anchorX="center"
          position={[0, -1.0, 0]}
          letterSpacing={0.4}
          fillOpacity={0}
        >
          VOTRE ÉPARGNE, EN MOUVEMENT.
          <meshStandardMaterial color="#44ccff" />
        </Text>
      </group>

      {/* Éléments Scène 3 (Orbit) */}
      <mesh ref={ringRef} visible={false} position={[0, 0, 0]} rotation={[Math.PI / 2.2, 0, 0]}>
        <ringGeometry args={[1.5, 1.54, 64]} />
        <meshBasicMaterial color="#00ffff" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      <group ref={orbitGroupRef} visible={false}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={orbitCount} array={orbitParticles} itemSize={3} />
          </bufferGeometry>
          <pointsMaterial size={0.04} color="#00ffff" transparent opacity={0} blending={THREE.AdditiveBlending} />
        </points>
      </group>

      {/* Onde Finale Scène 5 */}
      <mesh ref={finalWaveRef} visible={false} position={[0, 0.3, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.1, 0.15, 128]} />
        <meshBasicMaterial color="#44ccff" transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Lueur d'éveil Scène 1 */}
      <mesh ref={lightSweepRef} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.5]}>
        <planeGeometry args={[10, 0.1]} />
        <meshBasicMaterial color="#2266ff" transparent opacity={0.1} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  );
}
