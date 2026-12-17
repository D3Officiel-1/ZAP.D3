'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Stage, STAGE_INDEX } from '../../stage';

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSphere;
  uniform float uRing;
  uniform float uExit;
  uniform float uPixel;

  attribute vec3  aSphere;
  attribute vec3  aRing;
  attribute float aSize;
  attribute vec3  aColor;
  attribute float aSeed;

  varying vec3  vColor;
  varying float vFade;

  void main() {
    vColor = aColor;
    float a = smoothstep(0.0, 1.0, clamp((uSphere - aSeed * 0.3) / 0.7, 0.0, 1.0));
    float b = smoothstep(0.0, 1.0, clamp((uRing   - aSeed * 0.3) / 0.7, 0.0, 1.0));

    vec3 pos = mix(position, aSphere, a);
    pos      = mix(pos, aRing, b);

    pos += vec3(
      sin(uTime * 0.4 + aSeed * 30.0),
      cos(uTime * 0.4 + aSeed * 25.0),
      sin(uTime * 0.4 + aSeed * 15.0)
    ) * 0.1;

    pos *= 1.0 + uExit * uExit * 8.0;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    gl_PointSize = aSize * uPixel * (50.0 / -mv.z);
    vFade = clamp(1.0 - (-mv.z - 10.0) / 30.0, 0.1, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3  vColor;
  varying float vFade;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float alpha = (1.0 - smoothstep(0.2, 0.5, d)) * vFade;
    gl_FragColor = vec4(vColor, alpha * 0.6);
  }
`;

export function ParticleField({ stage }: { stage: Stage }) {
  const pointsRef = useRef<THREE.Points>(null!);
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);

  const N = size.width < 768 ? 4000 : 8000;

  const data = useMemo(() => {
    const position = new Float32Array(N * 3);
    const sphere = new Float32Array(N * 3);
    const ring = new Float32Array(N * 3);
    const sizes = new Float32Array(N);
    const colors = new Float32Array(N * 3);
    const seeds = new Float32Array(N);

    const color1 = new THREE.Color('#FF9500');
    const color2 = new THREE.Color('#F4F1EA');

    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      seeds[i] = Math.random();
      position[i3] = (Math.random() - 0.5) * 40;
      position[i3 + 1] = (Math.random() - 0.5) * 30;
      position[i3 + 2] = (Math.random() - 0.5) * 30 - 5;

      const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
      const r = 3.5;
      sphere[i3] = r * Math.cos(theta) * Math.sin(phi);
      sphere[i3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      sphere[i3 + 2] = r * Math.cos(phi);

      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const ringR = 4.2;
      const tube = 0.8 * Math.sqrt(Math.random());
      ring[i3] = (ringR + tube * Math.cos(v)) * Math.cos(u);
      ring[i3 + 1] = (ringR + tube * Math.cos(v)) * Math.sin(u);
      ring[i3 + 2] = tube * Math.sin(v);

      sizes[i] = 0.5 + Math.random() * 2;
      const c = Math.random() > 0.8 ? color1 : color2;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }
    return { position, sphere, ring, sizes, colors, seeds };
  }, [N]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uSphere: { value: 0 },
    uRing: { value: 0 },
    uExit: { value: 0 },
    uPixel: { value: 1 },
  }), []);

  useFrame((state, dt) => {
    if (!pointsRef.current) return;
    const idx = STAGE_INDEX[stage];
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uPixel.value = gl.getPixelRatio();
    uniforms.uSphere.value = THREE.MathUtils.damp(uniforms.uSphere.value, idx >= 1 ? 1 : 0, 1.5, dt);
    uniforms.uRing.value = THREE.MathUtils.damp(uniforms.uRing.value, idx >= 2 ? 1 : 0, 1.5, dt);
    uniforms.uExit.value = THREE.MathUtils.damp(uniforms.uExit.value, idx >= 5 ? 1 : 0, 2, dt);
    
    pointsRef.current.rotation.y += dt * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.position, 3]} />
        <bufferAttribute attach="attributes-aSphere" args={[data.sphere, 3]} />
        <bufferAttribute attach="attributes-aRing" args={[data.ring, 3]} />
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
