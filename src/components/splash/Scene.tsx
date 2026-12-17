
'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Float } from '@react-three/drei';
import * as THREE from 'three';

const BG_COLOR = '#050B18';
const ELECTRIC_BLUE = '#0866FF';
const CRYSTAL_TINT = '#0A1F44';

export function Scene({ onComplete }: { onComplete: () => void }) {
  const crystal = useRef<THREE.Group>(null!);
  const logo = useRef<THREE.Group>(null!);
  const ring = useRef<THREE.Mesh>(null!);
  const wave = useRef<THREE.Mesh>(null!);
  const particles = useRef<THREE.Points>(null!);
  const mainLight = useRef<THREE.PointLight>(null!);
  const completed = useRef(false);

  const count = 1500;

  // SCÈNE 1 : Préparation des données de particules
  const particleData = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const targets = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Position initiale : Sphère large
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 6 + Math.random() * 4;

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      // Cible : Autour du logo au centre
      const targetTheta = Math.random() * Math.PI * 2;
      const targetRadius = 0.5 + Math.random() * 0.5;
      targets[i * 3] = Math.cos(targetTheta) * targetRadius;
      targets[i * 3 + 1] = Math.sin(targetTheta) * targetRadius;
      targets[i * 3 + 2] = (Math.random() - 0.5) * 0.5;

      speeds[i] = 0.5 + Math.random();
    }

    return { positions, targets, speeds };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    // --- SCÈNE 1 : L'ÉVEIL (0 - 0.8s) ---
    if (particles.current) {
      const posAttr = particles.current.geometry.attributes.position;
      const posArray = posAttr.array as Float32Array;
      const mat = particles.current.material as THREE.PointsMaterial;
      
      const convergence = Math.min(1, t / 1.5);
      
      for (let i = 0; i < count; i++) {
        const k = i * 3;
        posArray[k] = THREE.MathUtils.lerp(particleData.positions[k], particleData.targets[k], convergence);
        posArray[k + 1] = THREE.MathUtils.lerp(particleData.positions[k + 1], particleData.targets[k + 1], convergence);
        posArray[k + 2] = THREE.MathUtils.lerp(particleData.positions[k + 2], particleData.targets[k + 2], convergence);
      }
      posAttr.needsUpdate = true;
      
      if (t > 1.2) mat.opacity = Math.max(0, mat.opacity - dt * 2);
    }

    // --- SCÈNE 2 : LA FORMATION DU SYMBOLE (0.8 - 1.8s) ---
    if (t >= 0.8 && crystal.current) {
      crystal.current.visible = true;
      const revealT = Math.min(1, (t - 0.8) / 0.8);
      crystal.current.scale.setScalar(revealT);
      crystal.current.rotation.y += dt * 0.2;
    }

    // --- SCÈNE 3 : L'ÉNERGIE FINANCIÈRE (1.8 - 3s) ---
    if (t >= 1.8 && ring.current) {
      ring.current.visible = true;
      const ringT = Math.min(1, (t - 1.8) / 1.2);
      ring.current.scale.setScalar(0.8 + ringT * 0.4);
      ring.current.rotation.z += dt * (4 - ringT * 3.5); // Rotation rapide puis ralentit
      (ring.current.material as THREE.MeshBasicMaterial).opacity = ringT * 0.6;
    }

    // --- SCÈNE 4 : RÉVÉLATION DE LA MARQUE (3 - 4s) ---
    if (t >= 3.0 && logo.current) {
      logo.current.visible = true;
      const logoT = Math.min(1, (t - 3.0) / 0.8);
      logo.current.position.y = -0.2 + logoT * 0.2;
      (logo.current.children[0].material as THREE.MeshPhysicalMaterial).opacity = logoT;
    }

    // --- SCÈNE 5 : LA SIGNATURE FINALE (4 - 5.5s) ---
    if (t >= 4.2 && wave.current) {
      wave.current.visible = true;
      const waveT = (t - 4.2) / 1.2;
      wave.current.scale.setScalar(0.1 + waveT * 40);
      (wave.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.4 * (1 - waveT));
      
      // Fond qui s'éclaircit légèrement vers la fin
      if (t > 4.5) {
        state.scene.background = new THREE.Color(BG_COLOR).lerp(new THREE.Color('#FFFFFF'), Math.pow(Math.min(1, (t - 4.5) / 1.0), 2));
      }

      // Sortie d'opacité globale
      if (t > 5.2) {
         crystal.current.scale.setScalar(Math.max(0, 1 - (t - 5.2) * 5));
         if (ring.current) ring.current.visible = false;
      }
    }

    // Fin de séquence
    if (t > 5.8 && !completed.current) {
      completed.current = true;
      onComplete();
    }
  });

  return (
    <>
      <color attach="background" args={[BG_COLOR]} />
      <ambientLight intensity={0.4} />
      <pointLight ref={mainLight} position={[0, 0, 5]} intensity={2.5} color={ELECTRIC_BLUE} />
      <spotLight position={[5, 5, 5]} angle={0.2} penumbra={1} intensity={1.5} color="#FFFFFF" />

      {/* Scène 1 : Particules d'éveil */}
      <points ref={particles}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={particleData.positions.slice()} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.02} color={ELECTRIC_BLUE} transparent opacity={0.8} blending={THREE.AdditiveBlending} />
      </points>

      {/* Scène 2 & 4 : Coeur de Cristal et Logo D3 */}
      <group ref={crystal} visible={false}>
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          {/* Sphère de cristal protectrice */}
          <mesh>
            <sphereGeometry args={[1, 64, 64]} />
            <meshPhysicalMaterial 
              color={CRYSTAL_TINT}
              transmission={0.9} 
              roughness={0.1} 
              thickness={2} 
              metalness={0.1}
              ior={1.45}
            />
          </mesh>

          {/* Logo D3 Intérieur (Géométrique pour fiabilité) */}
          <group ref={logo} visible={false} scale={0.6}>
            {/* D */}
            <group position={[-0.4, 0, 0]}>
              <RoundedBox args={[0.2, 1.2, 0.3]} radius={0.05} smoothness={4}>
                <meshPhysicalMaterial color={ELECTRIC_BLUE} emissive={ELECTRIC_BLUE} emissiveIntensity={0.5} transparent opacity={0} />
              </RoundedBox>
              <RoundedBox args={[0.6, 0.2, 0.3]} position={[0.2, 0.5, 0]} radius={0.05}>
                 <meshPhysicalMaterial color={ELECTRIC_BLUE} transparent opacity={0} />
              </RoundedBox>
              <RoundedBox args={[0.6, 0.2, 0.3]} position={[0.2, -0.5, 0]} radius={0.05}>
                 <meshPhysicalMaterial color={ELECTRIC_BLUE} transparent opacity={0} />
              </RoundedBox>
              <RoundedBox args={[0.2, 0.8, 0.3]} position={[0.5, 0, 0]} radius={0.05}>
                 <meshPhysicalMaterial color={ELECTRIC_BLUE} transparent opacity={0} />
              </RoundedBox>
            </group>
            {/* 3 */}
            <group position={[0.5, 0, 0]}>
               {[0.5, 0, -0.5].map((y, i) => (
                 <RoundedBox key={i} args={[0.6, 0.18, 0.3]} position={[0, y, 0]} radius={0.05}>
                   <meshPhysicalMaterial color={ELECTRIC_BLUE} transparent opacity={0} />
                 </RoundedBox>
               ))}
               <RoundedBox args={[0.18, 1.18, 0.3]} position={[0.25, 0, 0]} radius={0.05}>
                 <meshPhysicalMaterial color={ELECTRIC_BLUE} transparent opacity={0} />
               </RoundedBox>
            </group>
          </group>
        </Float>
      </group>

      {/* Scène 3 : Anneau orbital */}
      <mesh ref={ring} visible={false} rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[1.8, 0.01, 16, 100]} />
        <meshBasicMaterial color={ELECTRIC_BLUE} transparent opacity={0} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Scène 5 : Onde de choc */}
      <mesh ref={wave} visible={false} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.98, 1, 128]} />
        <meshBasicMaterial color={ELECTRIC_BLUE} transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  );
}
