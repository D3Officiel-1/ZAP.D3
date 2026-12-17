
'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, MeshTransmissionMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';

interface SceneProps {
  onComplete: () => void;
}

export function Scene({ onComplete }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const subtitleRef = useRef<any>(null);
  const [showSubtitle, setShowSubtitle] = useState(false);
  
  useFrame((state) => {
    if (!groupRef.current) return;
    
    const t = state.clock.getElapsedTime();
    
    // Rotation orbitale douce
    groupRef.current.rotation.y = Math.sin(t * 0.2) * 0.2;
    groupRef.current.rotation.x = Math.cos(t * 0.1) * 0.1;
    
    // Zoom cinématique fluide
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, 10, 0.02);
    state.camera.lookAt(0, 0, 0);

    // Animation du sous-titre
    if (subtitleRef.current && showSubtitle) {
      subtitleRef.current.fillOpacity = THREE.MathUtils.lerp(subtitleRef.current.fillOpacity || 0, 1, 0.05);
      subtitleRef.current.position.y = THREE.MathUtils.lerp(subtitleRef.current.position.y, -3.5, 0.05);
    }
  });

  useEffect(() => {
    const subtitleTimer = setTimeout(() => setShowSubtitle(true), 2000);
    const completeTimer = setTimeout(onComplete, 4500);
    return () => {
      clearTimeout(subtitleTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <group ref={groupRef}>
      <Float speed={3} rotationIntensity={1} floatIntensity={1}>
        <mesh ref={crystalRef} position={[0, 0, 0]}>
          <torusGeometry args={[2.5, 0.4, 64, 128]} />
          <MeshTransmissionMaterial
            backside
            samples={8} // Optimisé pour mobile
            thickness={0.5}
            chromaticAberration={0.1}
            anisotropy={0.1}
            distortion={0.1}
            distortionScale={0.1}
            temporalDistortion={0.1}
            color="#ffffff"
            transmission={1}
            metalness={0.05}
            roughness={0.05}
          />
        </mesh>
      </Float>

      <Text
        position={[0, 0, 0]}
        fontSize={2}
        color="#0b2a23"
        font="https://fonts.gstatic.com/s/unbounded/v3/9oRP7j1iP74f9v3J6jV_Vw.woff"
        anchorX="center"
        anchorY="middle"
        material-metalness={0.8}
        material-roughness={0.2}
      >
        D3
      </Text>

      <Text
        ref={subtitleRef}
        position={[0, -4, 0]} // Part de plus bas pour l'effet de montée
        fontSize={0.4}
        color="#FF9500"
        font="https://fonts.gstatic.com/s/manrope/v15/xn7_cKi-Ez7x5471-G2I.woff"
        letterSpacing={0.4}
        anchorX="center"
        anchorY="middle"
        fillOpacity={0}
      >
        ÉPARGNE ELITE
      </Text>

      <GoldDust count={60} />

      <pointLight position={[0, 0, 2]} intensity={0.5} color="#FF9500" />
    </group>
  );
}

function GoldDust({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 100;
      const factor = 20 + Math.random() * 100;
      const speed = 0.01 + Math.random() / 200;
      const xFactor = -5 + Math.random() * 10;
      const yFactor = -5 + Math.random() * 10;
      const zFactor = -5 + Math.random() * 10;
      temp.push({ t, factor, speed, xFactor, yFactor, zFactor, mx: 0, my: 0 });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    particles.forEach((particle, i) => {
      let { t, factor, speed, xFactor, yFactor, zFactor } = particle;
      t = particle.t += speed / 2;
      const a = Math.cos(t) + Math.sin(t * 1) / 10;
      const b = Math.sin(t) + Math.cos(t * 2) / 10;
      const s = Math.cos(t);
      
      const dummy = new THREE.Object3D();
      dummy.position.set(
        (particle.mx / 10) * a + xFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 1) * factor) / 10,
        (particle.my / 10) * b + yFactor + Math.sin((t / 10) * factor) + (Math.cos(t * 2) * factor) / 10,
        (particle.my / 10) * b + zFactor + Math.cos((t / 10) * factor) + (Math.sin(t * 3) * factor) / 10
      );
      dummy.scale.set(s, s, s);
      dummy.rotation.set(s * 5, s * 5, s * 5);
      dummy.updateMatrix();
      
      if (mesh.current) {
        mesh.current.setMatrixAt(i, dummy.matrix);
      }
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[new THREE.DodecahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({ color: '#FF9500', metalness: 1, roughness: 0 }), count]} />
  );
}
