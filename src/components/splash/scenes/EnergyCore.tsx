
'use client';

import React, { useMemo, useRef } from 'react';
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

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const targets = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Position initiale : aléatoire dans un cube
      positions[i3] = (Math.random() - 0.5) * 15;
      positions[i3 + 1] = (Math.random() - 0.5) * 15;
      positions[i3 + 2] = (Math.random() - 0.5) * 15;

      // Cible : Sphère de Fibonacci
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

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uStage: { value: 0 },
  }), []);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.getElapsedTime();
    uniforms.uStage.value = THREE.MathUtils.lerp(uniforms.uStage.value, stageValue, 0.05);
    
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.002;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTarget"
          count={count}
          array={particles.targets}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={count}
          array={particles.sizes}
          itemSize={1}
        />
      </bufferGeometry>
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
