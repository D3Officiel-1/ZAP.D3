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
  const count = 12000; // Plus de particules pour un effet "Ultra Stylé"

  const stageValue = useMemo(() => {
    switch (stage) {
      case 'origin': return 0.0;
      case 'reveal': return 1.0;
      case 'identity':
      case 'signature':
      case 'ready': return 1.6;
      case 'exit': return 5.0;
      default: return 0.0;
    }
  }, [stage]);

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const targets = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Dispersion initiale vaste
      positions[i3] = (Math.random() - 0.5) * 40;
      positions[i3 + 1] = (Math.random() - 0.5) * 40;
      positions[i3 + 2] = (Math.random() - 0.5) * 40;

      // Assemblage en "Cœur Quantique" (Torus Knot implicite)
      const t = Math.random() * Math.PI * 2;
      const p = Math.random() * Math.PI * 2;
      const r = 3.5 + Math.random() * 0.8;

      targets[i3] = r * Math.cos(t) * (2 + Math.cos(p));
      targets[i3 + 1] = r * Math.sin(t) * (2 + Math.cos(p));
      targets[i3 + 2] = r * Math.sin(p);

      sizes[i] = Math.random() * 2.5 + 0.5;
      
      // Variation de couleur : Or à Orange
      colors[i3] = 1.0;
      colors[i3 + 1] = 0.5 + Math.random() * 0.3;
      colors[i3 + 2] = Math.random() * 0.1;
    }

    return { positions, targets, sizes, colors };
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(particles.positions, 3));
    geo.setAttribute('aTarget', new THREE.BufferAttribute(particles.targets, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(particles.sizes, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(particles.colors, 3));
    return geo;
  }, [particles]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uStage: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) }
  }), []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    uniforms.uTime.value = state.clock.getElapsedTime();
    uniforms.uStage.value = THREE.MathUtils.lerp(uniforms.uStage.value, stageValue, 0.04);
    
    // Interaction subtile avec la souris
    uniforms.uMouse.value.x = THREE.MathUtils.lerp(uniforms.uMouse.value.x, state.mouse.x, 0.1);
    uniforms.uMouse.value.y = THREE.MathUtils.lerp(uniforms.uMouse.value.y, state.mouse.y, 0.1);
    
    // Rotation orbitale complexe
    pointsRef.current.rotation.y += 0.003;
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.2;
  });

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
