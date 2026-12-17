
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
  const textRef = useRef<any>(null);
  const [showText, setShowText] = useState(false);
  
  // Animation de la caméra et de la scène
  useFrame((state) => {
    if (!groupRef.current) return;
    
    const t = state.clock.getElapsedTime();
    
    // Rotation orbitale élégante de la caméra
    state.camera.position.x = Math.sin(t * 0.2) * 2;
    state.camera.position.y = Math.cos(t * 0.1) * 1;
    state.camera.lookAt(0, 0, 0);

    // Animation du texte "ELITE"
    if (textRef.current && showText) {
      textRef.current.fillOpacity = THREE.MathUtils.lerp(textRef.current.fillOpacity || 0, 1, 0.05);
      textRef.current.position.y = THREE.MathUtils.lerp(textRef.current.position.y, -2.2, 0.05);
    }
  });

  useEffect(() => {
    const subtitleTimer = setTimeout(() => setShowText(true), 1500);
    const completeTimer = setTimeout(onComplete, 5500);
    return () => {
      clearTimeout(subtitleTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        {/* Logo D3 Central - Effet Or Massif */}
        <Text
          position={[0, 0.2, 0]}
          fontSize={1.8}
          color="#FF9500"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/unbounded/v8/sJ0cGAyC109Z869aJ-F4.woff"
        >
          D3
          <meshStandardMaterial 
            color="#FF9500" 
            metalness={0.9} 
            roughness={0.1}
            envMapIntensity={2}
          />
        </Text>
      </Float>

      {/* Signature Finance Elite */}
      <Text
        ref={textRef}
        position={[0, -3, 0]}
        fontSize={0.28}
        color="#0b2a23"
        letterSpacing={0.5}
        anchorX="center"
        anchorY="middle"
        fillOpacity={0}
      >
        ÉPARGNE ELITE
      </Text>

      {/* Pluie de Pièces d'Or */}
      <GoldCoins count={45} />
      
      {/* Ombre portée pour l'ancrage visuel */}
      <ContactShadows 
        position={[0, -3.5, 0]} 
        opacity={0.4} 
        scale={20} 
        blur={2} 
        far={4.5} 
      />
    </group>
  );
}

function GoldCoins({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  
  // Création des pièces (cylindres très fins)
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 100;
      const factor = 20 + Math.random() * 50;
      const speed = 0.005 + Math.random() / 500;
      const xFactor = -6 + Math.random() * 12;
      const yFactor = -6 + Math.random() * 12;
      const zFactor = -6 + Math.random() * 12;
      const rotationSpeed = Math.random() * 0.02;
      temp.push({ t, factor, speed, xFactor, yFactor, zFactor, rotationSpeed });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    const dummy = new THREE.Object3D();
    particles.forEach((particle, i) => {
      let { t, factor, speed, xFactor, yFactor, zFactor, rotationSpeed } = particle;
      t = particle.t += speed;
      
      // Mouvement de cascade fluide
      dummy.position.set(
        xFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 1) * factor) / 10,
        yFactor + Math.sin((t / 10) * factor) + (Math.cos(t * 2) * factor) / 10,
        zFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 3) * factor) / 10
      );
      
      // Taille réaliste d'une pièce
      dummy.scale.set(0.6, 0.6, 0.6);
      
      // Rotation de pièce de monnaie (rotation sur l'axe propre)
      dummy.rotation.set(t * 2 * rotationSpeed, t * 1.5 * rotationSpeed, t * 1.2 * rotationSpeed);
      dummy.updateMatrix();
      
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh 
      ref={mesh} 
      args={[new THREE.CylinderGeometry(0.3, 0.3, 0.05, 32), null as any, count]}
    >
      <meshStandardMaterial 
        color="#FFD700" 
        metalness={1} 
        roughness={0.15} 
        envMapIntensity={1.5}
      />
    </instancedMesh>
  );
}
