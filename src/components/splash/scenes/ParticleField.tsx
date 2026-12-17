'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Stage, STAGE_INDEX } from '../../stage';

/**
 * Nuée de particules en LIGHT MODE.
 */

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSphere;
  uniform float uRing;
  uniform float uExit;
  uniform vec2  uMouse;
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
    float a = smoothstep(0.0, 1.0, clamp((uSphere - aSeed * 0.35) / 0.65, 0.0, 1.0));
    float b = smoothstep(0.0, 1.0, clamp((uRing   - aSeed * 0.35) / 0.65, 0.0, 1.0));

    vec3 pos = mix(position, aSphere, a);
    pos      = mix(pos, aRing, b);

    float calm = 1.0 - 0.7 * b;
    pos += vec3(
      sin(uTime * 0.6 + aSeed * 40.0),
      cos(uTime * 0.5 + aSeed * 31.0),
      sin(uTime * 0.4 + aSeed * 17.0)
    ) * 0.14 * calm;

    pos.z += sin(uTime * 1.4 + length(pos.xy) * 1.6) * 0.10 * b;

    vec2 m = uMouse * 6.0;
    float d = distance(pos.xy, m);
    float f = smoothstep(3.0, 0.0, d);
    pos.xy += normalize(pos.xy - m + 0.0001) * f * 0.55;

    pos *= 1.0 + uExit * uExit * 7.0;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    float sizeScale = 1.0 + uExit * 2.5;
    gl_PointSize = aSize * uPixel * sizeScale * (62.0 / -mv.z);
    vFade = clamp(1.25 - (-mv.z - 8.0) / 26.0, 0.25, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3  vColor;
  varying float vFade;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float disc = 1.0 - smoothstep(0.34, 0.5, d);
    float halo = (1.0 - smoothstep(0.0, 0.5, d)) * 0.35;
    float alpha = clamp(disc * 0.9 + halo, 0.0, 1.0) * vFade;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

interface Props {
  stage: Stage;
  count?: number;
}

export function ParticleField({ stage, count }: Props) {
  const pointsRef = useRef<THREE.Points>(null!);
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);

  const N = count ?? (size.width < 768 ? 6000 : 11000);

  const data = useMemo(() => {
    const position = new Float32Array(N * 3);
    const sphere = new Float32Array(N * 3);
    const ring = new Float32Array(N * 3);
    const sizes = new Float32Array(N);
    const colors = new Float32Array(N * 3);
    const seeds = new Float32Array(N);

    const palette = [
      new THREE.Color('#0E0E12'),
      new THREE.Color('#FF9500'),
      new THREE.Color('#5856D6'),
      new THREE.Color('#C9A24B'),
    ];

    const golden = Math.PI * (1 + Math.sqrt(5));

    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      seeds[i] = Math.random();

      position[i3] = (Math.random() - 0.5) * 34;
      position[i3 + 1] = (Math.random() - 0.5) * 22;
      position[i3 + 2] = (Math.random() - 0.5) * 26 - 4;

      const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
      const theta = golden * (i + 0.5);
      const r = 3.4 + (Math.random() - 0.5) * 0.18;
      sphere[i3] = r * Math.cos(theta) * Math.sin(phi);
      sphere[i3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      sphere[i3 + 2] = r * Math.cos(phi);

      if (Math.random() < 0.55) {
        const u = Math.random() * Math.PI * 2;
        const v = Math.random() * Math.PI * 2;
        const R = 3.9;
        const tube = 0.95 * Math.sqrt(Math.random());
        ring[i3] = (R + tube * Math.cos(v)) * Math.cos(u);
        ring[i3 + 1] = (R + tube * Math.cos(v)) * Math.sin(u);
        ring[i3 + 2] = tube * Math.sin(v);
      } else {
        const k = Math.floor(Math.random() * 3);
        const radius = 5.3 + k * 0.95;
        const ang = Math.random() * Math.PI * 2;
        const tilt = 0.25 + k * 0.38;
        const x = radius * Math.cos(ang);
        const y = radius * Math.sin(ang);
        ring[i3] = x + (Math.random() - 0.5) * 0.08;
        ring[i3 + 1] = y * Math.cos(tilt) + (Math.random() - 0.5) * 0.08;
        ring[i3 + 2] = y * Math.sin(tilt) + (Math.random() - 0.5) * 0.08;
      }

      sizes[i] = 0.55 + Math.pow(Math.random(), 3) * 2.4;
      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    return { position, sphere, ring, sizes, colors, seeds };
  }, [N]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSphere: { value: 0 },
      uRing: { value: 0 },
      uExit: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uPixel: { value: 1 },
    }),
    []
  );

  useFrame((state, dt) => {
    const idx = STAGE_INDEX[stage];
    const u = uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uPixel.value = gl.getPixelRatio();
    u.uSphere.value = THREE.MathUtils.damp(u.uSphere.value, idx >= 1 ? 1 : 0, 1.6, dt);
    u.uRing.value = THREE.MathUtils.damp(u.uRing.value, idx >= 2 ? 1 : 0, 1.4, dt);
    u.uExit.value = THREE.MathUtils.damp(u.uExit.value, idx >= 5 ? 1 : 0, 2.2, dt);
    u.uMouse.value.lerp(state.pointer, 0.08);

    const spin = idx < 2 ? 0.25 : 0.04;
    pointsRef.current.rotation.y += dt * spin;
    pointsRef.current.rotation.y *= idx >= 2 ? 1 - Math.min(dt * 1.2, 1) : 1;
    pointsRef.current.rotation.x = THREE.MathUtils.damp(
      pointsRef.current.rotation.x,
      idx >= 2 ? -state.pointer.y * 0.18 : 0.2,
      2,
      dt
    );
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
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
        blending={THREE.NormalBlending}
      />
    </points>
  );
}
