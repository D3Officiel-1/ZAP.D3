'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Float, Sphere } from '@react-three/drei';

/**
 * SCÈNE CINÉMATIQUE AAA - D3 ÉPARGNE
 * Version ultra-robuste sans dépendances de polices externes.
 */
export function Scene({ onComplete }: { onComplete: () => void }) {
  const particlesRef = useRef<THREE.Points>(null!);
  const logoGroupRef = useRef<THREE.Group>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);
  const orbitGroupRef = useRef<THREE.Group>(null!);
  const waveRef = useRef<THREE.Mesh>(null!);
  const mainLightRef = useRef<THREE.PointLight>(null!);
  const sweepRef = useRef<THREE.Mesh>(null!);

  const hasCompleted = useRef(false);

  // Scène 1: Particules d'éveil (1500 points)
  const count = 1500;
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 8 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      
      cols[i * 3] = 0.03; // R
      cols[i * 3 + 1] = 0.4; // G
      cols[i * 3 + 2] = 1.0; // B
    }
    return { positions: pos, colors: cols };
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // --- SCÈNE 1: L'ÉVEIL (0 - 0.8s) ---
    if (particlesRef.current) {
      const posAttr = particlesRef.current.geometry.attributes.position;
      const posArray = posAttr.array as Float32Array;
      const mat = particlesRef.current.material as THREE.PointsMaterial;
      
      // Convergence gravitationnelle
      const convergence = t < 1.0 ? 0.92 : 0.8;
      for (let i = 0; i < count; i++) {
        posArray[i * 3] *= convergence;
        posArray[i * 3 + 1] *= convergence;
        posArray[i * 3 + 2] *= convergence;
      }
      posAttr.needsUpdate = true;
      
      if (t > 1.2) mat.opacity = Math.max(0, mat.opacity - 0.05);
    }

    // Balayage lumineux horizontal
    if (sweepRef.current) {
      sweepRef.current.position.x = -8 + (t % 2) * 8;
      sweepRef.current.visible = t < 1.0;
    }

    // --- SCÈNE 2: FORMATION DU SYMBOLE (0.8 - 1.8s) ---
    if (t >= 0.8 && logoGroupRef.current) {
      logoGroupRef.current.visible = true;
      const revealT = Math.min(1, (t - 0.8) / 0.8);
      logoGroupRef.current.scale.setScalar(0.5 + revealT * 0.5);
      logoGroupRef.current.rotation.y = Math.sin(t * 0.5) * 0.2;
      
      // Scène 5: Transition finale (réduction)
      if (t > 4.2) {
        const exitT = (t - 4.2) / 1.0;
        logoGroupRef.current.scale.setScalar(Math.max(0, 1 - exitT * 1.5));
        logoGroupRef.current.position.y = exitT * 0.5;
      }
    }

    // --- SCÈNE 3: ÉNERGIE FINANCIÈRE (1.8 - 3.0s) ---
    if (t >= 1.8) {
      if (ringRef.current) {
        ringRef.current.visible = true;
        ringRef.current.rotation.z += 0.05;
        const ringOpacity = Math.min(0.6, (t - 1.8) * 2);
        (ringRef.current.material as THREE.MeshBasicMaterial).opacity = t > 4.0 ? Math.max(0, ringOpacity - (t - 4.0)) : ringOpacity;
      }
      if (mainLightRef.current) {
        mainLightRef.current.intensity = 2 + Math.sin(t * 10) * 0.5;
      }
    }

    // --- SCÈNE 5: SIGNATURE FINALE (4.0 - 5.5s) ---
    if (t >= 4.0 && waveRef.current) {
      waveRef.current.visible = true;
      const wT = (t - 4.0) / 1.2;
      waveRef.current.scale.setScalar(0.1 + wT * 30);
      (waveRef.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.4 * (1 - wT));
      
      // Éclaircissement progressif du fond
      state.scene.background = new THREE.Color('#050B18').lerp(new THREE.Color('#ffffff'), Math.pow(Math.min(1, wT * 1.5), 2));
    }

    // Fin de séquence
    if (t > 5.5 && !hasCompleted.current) {
      hasCompleted.current = true;
      onComplete();
    }
  });

  return (
    <>
      <color attach="background" args={['#050B18']} />
      <ambientLight intensity={0.5} />
      <pointLight ref={mainLightRef} position={[0, 0, 3]} intensity={2} color="#0866FF" />
      <spotLight position={[5, 5, 5]} angle={0.15} penumbra={1} intensity={3} color="#ffffff" />

      {/* Scène 1: Particules d'éveil */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.03} vertexColors transparent opacity={0.9} blending={THREE.AdditiveBlending} />
      </points>

      {/* Balayage horizontal */}
      <mesh ref={sweepRef} position={[0, 0, 1]}>
        <planeGeometry args={[0.05, 10]} />
        <meshBasicMaterial color="#0866FF" transparent opacity={0.3} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Scène 2: Logo D3 (Généré par des formes pour éviter le chargement de police) */}
      <group ref={logoGroupRef} visible={false}>
        {/* Le "D" stylisé via des cubes cristallins */}
        <group position={[-0.4, 0, 0]}>
           {/* Barre verticale */}
           <mesh position={[0, 0, 0]}>
             <boxGeometry args={[0.2, 1.2, 0.2]} />
             <meshPhysicalMaterial color="#0866FF" transmission={0.9} roughness={0.1} thickness={0.5} metalness={0.2} />
           </mesh>
           {/* Courbe du D (approximée par des segments) */}
           <mesh position={[0.3, 0.5, 0]} rotation={[0, 0, -Math.PI/4]}>
             <boxGeometry args={[0.2, 0.6, 0.2]} />
             <meshPhysicalMaterial color="#0866FF" transmission={0.9} roughness={0.1} />
           </mesh>
           <mesh position={[0.5, 0, 0]}>
             <boxGeometry args={[0.2, 0.5, 0.2]} />
             <meshPhysicalMaterial color="#0866FF" transmission={0.9} roughness={0.1} />
           </mesh>
           <mesh position={[0.3, -0.5, 0]} rotation={[0, 0, Math.PI/4]}>
             <boxGeometry args={[0.2, 0.6, 0.2]} />
             <meshPhysicalMaterial color="#0866FF" transmission={0.9} roughness={0.1} />
           </mesh>
        </group>
        {/* Le "3" stylisé */}
        <group position={[0.6, 0, 0]}>
           <mesh position={[0, 0.45, 0]}>
             <boxGeometry args={[0.6, 0.15, 0.2]} />
             <meshPhysicalMaterial color="#0866FF" transmission={0.9} roughness={0.1} />
           </mesh>
           <mesh position={[0, 0, 0]}>
             <boxGeometry args={[0.5, 0.15, 0.2]} />
             <meshPhysicalMaterial color="#0866FF" transmission={0.9} roughness={0.1} />
           </mesh>
           <mesh position={[0, -0.45, 0]}>
             <boxGeometry args={[0.6, 0.15, 0.2]} />
             <meshPhysicalMaterial color="#0866FF" transmission={0.9} roughness={0.1} />
           </mesh>
           <mesh position={[0.25, 0, 0]}>
             <boxGeometry args={[0.15, 1.05, 0.2]} />
             <meshPhysicalMaterial color="#0866FF" transmission={0.9} roughness={0.1} />
           </mesh>
        </group>
      </group>

      {/* Scène 3: Anneau orbital */}
      <mesh ref={ringRef} visible={false} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.8, 0.015, 16, 100]} />
        <meshBasicMaterial color="#0866FF" transparent opacity={0} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Scène 5: Onde de choc */}
      <mesh ref={waveRef} visible={false} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.98, 1, 128]} />
        <meshBasicMaterial color="#0866FF" transparent opacity={0} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
    </>
  );
}
