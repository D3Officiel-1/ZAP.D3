'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Stage, STAGE_INDEX } from '../../stage';

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uExit;
  uniform float uPixel;

  attribute float aSize;
  attribute vec3 aColor;
  attribute float aSeed;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    
    vec3 pos = position;
    
    // Mouvement organique de flottement
    pos.x += sin(uTime * 0.5 + aSeed * 100.0) * 0.5;
    pos.y += cos(uTime * 0.5 + aSeed * 100.0) * 0.5;
    pos.z += sin(uTime * 0.5 + aSeed * 50.0) * 0.5;

    // Expansion finale
    pos *= 1.0 + uExit * uExit * 15.0;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = aSize * uPixel * (30.0 / -mv.z);
    gl_PointSize = size * mix(0.1, 1.0, uProgress);
    
    // Fade out basé sur la distance
    vAlpha = smoothstep(0.0, 1.0, uProgress) * clamp(1.0 - (-mv.z / 40.0), 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float glow = (1.0 - smoothstep(0.0, 0.5, d));
    gl_FragColor = vec4(vColor, vAlpha * glow * 0.5);
  }
`;

export function ParticleField({ stage }: { stage: Stage }) {
  const pointsRef = useRef<THREE.Points>(null!);
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);

  const N = size.width < 768 ? 2000 : 5000;

  const data = useMemo(() => {
    const position = new Float32Array(N * 3);
    const sizes = new Float32Array(N);
    const colors = new Float32Array(N * 3);
    const seeds = new Float32Array(N);

    const c1 = new THREE.Color('#FF9500');
    const c2 = new THREE.Color('#000000');

    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      seeds[i] = Math.random();
      
      // Distribution sphérique large
      const r = 5 + Math.random() * 25;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      position[i3] = r * Math.sin(phi) * Math.cos(theta);
      position[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      position[i3 + 2] = r * Math.cos(phi);

      sizes[i] = 1 + Math.random() * 3;
      
      const c = Math.random() > 0.9 ? c1 : c2;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }
    return { position, sizes, colors, seeds };
  }, [N]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uExit: { value: 0 },
    uPixel: { value: 1 },
  }), []);

  useFrame((state, dt) => {
    if (!pointsRef.current) return;
    const idx = STAGE_INDEX[stage];
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uPixel.value = gl.getPixelRatio();
    
    uniforms.uProgress.value = THREE.MathUtils.damp(uniforms.uProgress.value, idx >= 1 ? 1 : 0, 1.2, dt);
    uniforms.uExit.value = THREE.MathUtils.damp(uniforms.uExit.value, idx >= 5 ? 1 : 0, 1.5, dt);
    
    pointsRef.current.rotation.y += dt * 0.03;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.position, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[data.sizes, 1]} />
        <bufferAttribute attach="attributes-aColor" args={[data.colors, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[data.seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
}
