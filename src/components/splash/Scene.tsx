'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, ContactShadows, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';

interface SceneProps {
  onComplete: () => void;
}

export function Scene({ onComplete }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  // Animation cinématique de la caméra et de la scène
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    
    // Mouvement orbital doux
    state.camera.position.x = Math.sin(t * 0.3) * 1.5;
    state.camera.position.y = Math.cos(t * 0.2) * 0.5;
    state.camera.lookAt(0, 0, 0);

    // Rotation lente du logo central
    groupRef.current.rotation.y = t * 0.2;
  });

  useEffect(() => {
    // Redirection automatique après l'animation
    const timer = setTimeout(onComplete, 5000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <>
      {/* Configuration Camera Fail-safe */}
      <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={40} />

      <group ref={groupRef}>
        <Float speed={3} rotationIntensity={0.5} floatIntensity={0.5}>
          {/* Logo D3 Symbolique - Forgé dans l'Or */}
          {/* On utilise un Tore et une Sphère pour créer un symbole de 'Coffre/Épargne' stylisé */}
          <mesh position={[0, 0, 0]}>
            <torusGeometry args={[1.2, 0.15, 16, 100]} />
            <meshStandardMaterial 
              color="#FFD700" 
              metalness={1} 
              roughness={0.1} 
              emissive="#332200"
            />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.6, 32, 32]} />
            <meshStandardMaterial 
              color="#FFD700" 
              metalness={1} 
              roughness={0.05} 
              emissive="#443300"
            />
          </mesh>
        </Float>

        {/* Pluie de pièces d'or - Identité Finance */}
        <GoldRain count={60} />
      </group>

      {/* Éclairage Studio Premium (Fail-safe) */}
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={2} color="#ffffff" />
      <pointLight position={[-10, 5, -5]} intensity={1} color="#FFD700" />
      <spotLight 
        position={[0, 10, 0]} 
        intensity={2.5} 
        angle={0.5} 
        penumbra={1} 
        color="#ffffff" 
      />

      {/* Ombre au sol pour l'ancrage visuel */}
      <ContactShadows 
        position={[0, -3.5, 0]} 
        opacity={0.3} 
        scale={15} 
        blur={2.5} 
        far={4} 
      />
    </>
  );
}

function GoldRain({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  
  // Création des positions initiales des pièces
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      temp.push({
        t: Math.random() * 100,
        speed: 0.01 + Math.random() * 0.02,
        pos: [
          (Math.random() - 0.5) * 10, // X
          (Math.random() - 0.5) * 10, // Y
          (Math.random() - 0.5) * 10  // Z
        ],
        rot: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
        rotSpeed: [Math.random() * 0.02, Math.random() * 0.02, Math.random() * 0.02]
      });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    const dummy = new THREE.Object3D();
    particles.forEach((p, i) => {
      p.t += p.speed;
      
      // Mouvement de flottement cinématique
      const x = p.pos[0] + Math.cos(p.t) * 0.5;
      const y = p.pos[1] + Math.sin(p.t * 0.8) * 0.5;
      const z = p.pos[2] + Math.sin(p.t * 0.5) * 0.5;
      
      dummy.position.set(x, y, z);
      
      // Rotation de pièce de monnaie
      dummy.rotation.set(
        p.rot[0] + state.clock.elapsedTime * p.rotSpeed[0] * 5,
        p.rot[1] + state.clock.elapsedTime * p.rotSpeed[1] * 5,
        p.rot[2] + state.clock.elapsedTime * p.rotSpeed[2] * 5
      );
      
      dummy.scale.set(0.5, 0.5, 0.5);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh 
      ref={mesh} 
      args={[new THREE.CylinderGeometry(0.3, 0.3, 0.04, 32), null as any, count]}
    >
      <meshStandardMaterial 
        color="#FFCC00" 
        metalness={1} 
        roughness={0.1}
      />
    </instancedMesh>
  );
}
