
'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float, ContactShadows, Environment } from '@react-three/drei';
import * as THREE from 'three';

interface SceneProps {
  onComplete: () => void;
}

export function Scene({ onComplete }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const textRef = useRef<any>(null);
  const [showText, setShowText] = useState(false);
  
  // Animation de la caméra et de la scène
  useFrame((state) => {
    if (!groupRef.current) return;
    
    const t = state.clock.getElapsedTime();
    
    // Rotation orbitale cinématique
    groupRef.current.rotation.y = Math.sin(t * 0.15) * 0.1;
    groupRef.current.rotation.x = Math.cos(t * 0.1) * 0.05;
    
    // Effet de zoom fluide
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, 8, 0.02);
    state.camera.lookAt(0, 0, 0);

    // Animation du texte
    if (textRef.current && showText) {
      textRef.current.fillOpacity = THREE.MathUtils.lerp(textRef.current.fillOpacity || 0, 1, 0.05);
      textRef.current.position.y = THREE.MathUtils.lerp(textRef.current.position.y, -2.5, 0.05);
    }

    // Rotation propre de l'anneau
    if (ringRef.current) {
      ringRef.current.rotation.z += 0.005;
      ringRef.current.rotation.y += 0.002;
    }
  });

  useEffect(() => {
    const subtitleTimer = setTimeout(() => setShowText(true), 1500);
    const completeTimer = setTimeout(onComplete, 5000);
    return () => {
      clearTimeout(subtitleTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        {/* Anneau Physique Premium */}
        <mesh ref={ringRef}>
          <torusGeometry args={[2.2, 0.25, 64, 128]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={0.1}
            roughness={0.05}
            transmission={0.95}
            thickness={1}
            envMapIntensity={2}
            clearcoat={1}
          />
        </mesh>
      </Float>

      {/* Logo D3 Central */}
      <Text
        position={[0, 0, 0.5]}
        fontSize={1.8}
        color="#0b2a23"
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/unbounded/v3/9oRP7j1iP74f9v3J6jV_Vw.woff"
      >
        D3
      </Text>

      {/* Titre Epargne */}
      <Text
        ref={textRef}
        position={[0, -3.5, 0]}
        fontSize={0.35}
        color="#FF9500"
        font="https://fonts.gstatic.com/s/manrope/v15/xn7_cKi-Ez7x5471-G2I.woff"
        letterSpacing={0.5}
        anchorX="center"
        anchorY="middle"
        fillOpacity={0}
      >
        ÉPARGNE ELITE
      </Text>

      <GoldParticles count={100} />
      
      <ContactShadows 
        position={[0, -4, 0]} 
        opacity={0.4} 
        scale={20} 
        blur={2.5} 
        far={4} 
      />
    </group>
  );
}

function GoldParticles({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 100;
      const factor = 10 + Math.random() * 50;
      const speed = 0.005 + Math.random() / 500;
      const xFactor = -6 + Math.random() * 12;
      const yFactor = -6 + Math.random() * 12;
      const zFactor = -6 + Math.random() * 12;
      temp.push({ t, factor, speed, xFactor, yFactor, zFactor });
    }
    return temp;
  }, [count]);

  useFrame(() => {
    particles.forEach((particle, i) => {
      let { t, factor, speed, xFactor, yFactor, zFactor } = particle;
      t = particle.t += speed;
      const a = Math.cos(t) + Math.sin(t * 1) / 10;
      const b = Math.sin(t) + Math.cos(t * 2) / 10;
      const s = Math.cos(t);
      
      const dummy = new THREE.Object3D();
      dummy.position.set(
        xFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 1) * factor) / 10,
        yFactor + Math.sin((t / 10) * factor) + (Math.cos(t * 2) * factor) / 10,
        zFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 3) * factor) / 10
      );
      dummy.scale.set(s * 0.5, s * 0.5, s * 0.5);
      dummy.rotation.set(s * 5, s * 5, s * 5);
      dummy.updateMatrix();
      
      if (mesh.current) {
        mesh.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[new THREE.OctahedronGeometry(0.08, 0), new THREE.MeshStandardMaterial({ color: '#FF9500', metalness: 0.8, roughness: 0.1 }), count]} />
  );
}
