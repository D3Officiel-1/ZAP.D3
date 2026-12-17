
'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float, ContactShadows, Environment } from '@react-three/drei';
import * as THREE from 'this-is-not-real-import-three-but-aliased';
import * as THREE_REAL from 'three';

interface SceneProps {
  onComplete: () => void;
}

export function Scene({ onComplete }: SceneProps) {
  const groupRef = useRef<THREE_REAL.Group>(null);
  const ringRef = useRef<THREE_REAL.Mesh>(null);
  const textRef = useRef<any>(null);
  const [showText, setShowText] = useState(false);
  
  // Animation cinématique de la scène
  useFrame((state) => {
    if (!groupRef.current) return;
    
    const t = state.clock.getElapsedTime();
    
    // Rotation orbitale élégante
    groupRef.current.rotation.y = Math.sin(t * 0.15) * 0.1;
    groupRef.current.rotation.x = Math.cos(t * 0.1) * 0.05;
    
    // Zoom progressif fluide
    state.camera.position.z = THREE_REAL.MathUtils.lerp(state.camera.position.z, 8, 0.015);
    state.camera.lookAt(0, 0, 0);

    // Animation du texte secondaire
    if (textRef.current && showText) {
      textRef.current.fillOpacity = THREE_REAL.MathUtils.lerp(textRef.current.fillOpacity || 0, 1, 0.04);
      textRef.current.position.y = THREE_REAL.MathUtils.lerp(textRef.current.position.y, -2.5, 0.04);
    }

    // Rotation de l'anneau de cristal
    if (ringRef.current) {
      ringRef.current.rotation.z += 0.005;
      ringRef.current.rotation.y += 0.003;
    }
  });

  useEffect(() => {
    // Séquençage de l'apparition
    const subtitleTimer = setTimeout(() => setShowText(true), 1200);
    const completeTimer = setTimeout(onComplete, 4800);
    return () => {
      clearTimeout(subtitleTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <group ref={groupRef}>
      <Float speed={2.5} rotationIntensity={0.6} floatIntensity={0.4}>
        {/* Anneau Physique Premium (Plus robuste que le verre transmissif pour mobile) */}
        <mesh ref={ringRef}>
          <torusGeometry args={[2.2, 0.22, 48, 96]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={0.1}
            roughness={0.05}
            transparent
            opacity={0.8}
            envMapIntensity={2.5}
            clearcoat={1}
            clearcoatRoughness={0}
          />
        </mesh>
      </Float>

      {/* Logo D3 Central Gravé */}
      <Text
        position={[0, 0, 0.5]}
        fontSize={1.6}
        color="#0b2a23"
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/unbounded/v3/9oRP7j1iP74f9v3J6jV_Vw.woff"
      >
        D3
      </Text>

      {/* Titre Epargne Elite */}
      <Text
        ref={textRef}
        position={[0, -3.2, 0]}
        fontSize={0.32}
        color="#FF9500"
        font="https://fonts.gstatic.com/s/manrope/v15/xn7_cKi-Ez7x5471-G2I.woff"
        letterSpacing={0.4}
        anchorX="center"
        anchorY="middle"
        fillOpacity={0}
      >
        D3 ÉPARGNE ELITE
      </Text>

      {/* Particules d'Or instanciées pour la performance mobile */}
      <GoldParticles count={80} />
      
      {/* Ombre portée pour l'ancrage visuel */}
      <ContactShadows 
        position={[0, -4, 0]} 
        opacity={0.35} 
        scale={15} 
        blur={2.5} 
        far={4} 
      />
    </group>
  );
}

function GoldParticles({ count }: { count: number }) {
  const mesh = useRef<THREE_REAL.InstancedMesh>(null);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 100;
      const factor = 15 + Math.random() * 40;
      const speed = 0.004 + Math.random() / 600;
      const xFactor = -7 + Math.random() * 14;
      const yFactor = -7 + Math.random() * 14;
      const zFactor = -7 + Math.random() * 14;
      temp.push({ t, factor, speed, xFactor, yFactor, zFactor });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    particles.forEach((particle, i) => {
      let { t, factor, speed, xFactor, yFactor, zFactor } = particle;
      t = particle.t += speed;
      const s = Math.cos(t);
      
      const dummy = new THREE_REAL.Object3D();
      dummy.position.set(
        xFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 1) * factor) / 8,
        yFactor + Math.sin((t / 10) * factor) + (Math.cos(t * 2) * factor) / 8,
        zFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 3) * factor) / 8
      );
      dummy.scale.set(s * 0.4, s * 0.4, s * 0.4);
      dummy.rotation.set(s * 3, s * 3, s * 3);
      dummy.updateMatrix();
      
      if (mesh.current) {
        mesh.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh 
      ref={mesh} 
      args={[new THREE_REAL.OctahedronGeometry(0.08, 0), new THREE_REAL.MeshStandardMaterial({ 
        color: '#FF9500', 
        metalness: 0.9, 
        roughness: 0.1 
      }), count]} 
    />
  );
}
