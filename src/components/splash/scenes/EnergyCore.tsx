
'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { energyVertexShader } from '../shaders/energy.vert';
import { energyFragmentShader } from '../shaders/energy.frag';

interface EnergyCoreProps {
  stage: string;
}

export function EnergyCore({ stage }: EnergyCoreProps) {
  const pointsRef = useRef<THREE.Points>(null!);
  const count = 2500;

  // Calcul du stage pour l'uniforme du shader
  const stageValue = useMemo(() => {
    switch (stage) {
      case 'origin': return 0.0;
      case 'reveal': return 1.0;
      case 'identity':
      case 'signature':
      case 'ready': return 1.5;
      case 'exit': return 3.0;
      default: return 0.0;
    }
  }, [stage]);

  // Génération des données de particules stable
  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const targets = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Position initiale aléatoire
      positions[i3] = (Math.random() - 0.5) * 15;
      positions[i3 + 1] = (Math.random() - 0.5) * 15;
      positions[i3 + 2] = (Math.random() - 0.5) * 15;

      // Position cible (sphère)
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;
      const radius = 2.0;

      targets[i3] = radius * Math.cos(theta) * Math.sin(phi);
      targets[i3 + 1] = radius * Math.sin(theta) * Math.sin(phi);
      targets[i3 + 2] = radius * Math.cos(phi);

      sizes[i] = Math.random() * 2.0 + 0.5;
    }

    return { positions, targets, sizes };
  }, [count]);

  // Création de la géométrie via useMemo pour éviter les erreurs de réconciliation Fiber
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(particles.positions, 3));
    geo.setAttribute('aTarget', new THREE.BufferAttribute(particles.targets, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(particles.sizes, 1));
    return geo;
  }, [particles]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uStage: { value: 0 },
  }), []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    
    uniforms.uTime.value = state.clock.getElapsedTime();
    uniforms.uStage.value = THREE.MathUtils.lerp(uniforms.uStage.value, stageValue, 0.05);
    
    pointsRef.current.rotation.y += 0.002;
  });

  // Nettoyage impératif de la géométrie
  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        vertexShader={energyVertexShader}
        fragmentShader={energyFragmentShader}
        uniforms={uniforms}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
