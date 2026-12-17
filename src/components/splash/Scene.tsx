'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Text, MeshTransmissionMaterial, Float } from '@react-three/drei';

/**
 * Scène Splash Screen Cinématique
 * Scène 1 (0-0.8s) : L'Éveil
 * Scène 2 (0.8-1.8s) : La formation du symbole
 */
export function Scene({ onComplete }: { onComplete: () => void }) {
  const particlesRef = useRef<THREE.Points>(null!);
  const logoGroupRef = useRef<THREE.Group>(null!);
  const lightSweepRef = useRef<THREE.Mesh>(null!);
  const reflectionLightRef = useRef<THREE.SpotLight>(null!);

  const { viewport } = useThree();

  // Configuration des particules
  const count = 1000;
  const particles = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Position initiale dans un espace sphérique large
      const radius = 8 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);
    }
    return pos;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // --- ANIMATION DES PARTICULES (Scène 1 & 2) ---
    const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
    const material = particlesRef.current.material as THREE.PointsMaterial;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Convergence gravitationnelle vers le centre
      // Accélération de la convergence à partir de 0.8s
      const convergenceSpeed = t < 0.8 ? 0.97 : 0.94;
      
      positions[i3] *= convergenceSpeed;
      positions[i3 + 1] *= convergenceSpeed;
      positions[i3 + 2] *= convergenceSpeed;
    }
    particlesRef.current.geometry.attributes.position.needsUpdate = true;

    // Disparition progressive des particules lors de la formation du logo (Scène 2)
    if (t > 0.8) {
      material.opacity = Math.max(0, 0.8 - (t - 0.8) * 1.5);
    }

    // --- BALAYAGE LUMINEUX (Scène 1) ---
    if (lightSweepRef.current && t < 1.0) {
      lightSweepRef.current.position.x = -10 + t * 20;
      const sweepMaterial = lightSweepRef.current.material as THREE.MeshBasicMaterial;
      sweepMaterial.opacity = Math.max(0, 0.3 - (t - 0.5));
    }

    // --- FORMATION DU SYMBOLE (Scène 2 : 0.8s à 1.8s) ---
    if (t >= 0.8 && t <= 1.8) {
      if (logoGroupRef.current) {
        logoGroupRef.current.visible = true;
        // Apparition en fondu et léger scale-up
        const progress = (t - 0.8) / 1.0;
        logoGroupRef.current.scale.setScalar(0.9 + progress * 0.1);
        
        // Rotation tridimensionnelle très légère
        logoGroupRef.current.rotation.y = Math.sin(t * 0.8) * 0.15;
        logoGroupRef.current.rotation.x = Math.cos(t * 0.5) * 0.05;
      }

      // Reflet lumineux qui parcourt les contours
      if (reflectionLightRef.current) {
        reflectionLightRef.current.intensity = 5 * Math.sin((t - 0.8) * Math.PI);
        reflectionLightRef.current.position.x = -5 + (t - 0.8) * 10;
      }
    }

    // Garder le logo visible après la formation
    if (t > 1.8 && logoGroupRef.current) {
      logoGroupRef.current.visible = true;
      logoGroupRef.current.rotation.y = Math.sin(t * 0.2) * 0.1;
    }

    // Note : onComplete sera appelé à la fin de la Scène 3
  });

  return (
    <>
      <ambientLight intensity={0.3} color="#4488ff" />
      <pointLight position={[0, 0, 5]} intensity={0.5} color="#00ffff" />
      
      {/* Lumière de reflet pour le contour (Scène 2) */}
      <spotLight
        ref={reflectionLightRef}
        position={[-5, 2, 2]}
        angle={0.4}
        penumbra={1}
        intensity={0}
        color="#ffffff"
      />

      {/* Particules */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={particles}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.035}
          color="#44ccff"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Symbole D3 Cristallin */}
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
              distortion={0}
              distortionScale={0}
              temporalDistortion={0}
              color="#44ccff"
            />
          </Text>
        </Float>
      </group>

      {/* Lame de lumière (Scène 1) */}
      <mesh ref={lightSweepRef} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 1]}>
        <planeGeometry args={[15, 0.2]} />
        <meshBasicMaterial 
          color="#2266ff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  );
}
