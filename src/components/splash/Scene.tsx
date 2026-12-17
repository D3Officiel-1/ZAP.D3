'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Float } from '@react-three/drei';
import * as THREE from 'three';

const SKY = '#65C9FF';
const BLUE = '#168FFF';
const WHITE = '#FFFFFF';

/**
 * Moteur 3D de la séquence SKY VAULT.
 * Gère uniquement les éléments géométriques et les particules.
 */
export function Scene({ onComplete }: { onComplete: () => void }) {
  const crystal = useRef<THREE.Group>(null!);
  const logo = useRef<THREE.Group>(null!);
  const ring1 = useRef<THREE.Mesh>(null!);
  const ring2 = useRef<THREE.Mesh>(null!);
  const halo = useRef<THREE.Mesh>(null!);
  const particles = useRef<THREE.Points>(null!);
  const completed = useRef(false);

  const count = 1100;

  const particleData = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const targets = new Float32Array(count * 3);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 3.5 + Math.random() * 5;

      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * radius;
      positions[i * 3 + 2] = Math.cos(phi) * radius;

      targets[i * 3] = Math.sin(theta) * 0.9;
      targets[i * 3 + 1] = Math.cos(theta) * 0.9;
      targets[i * 3 + 2] = Math.sin(phi) * 0.3;

      phases[i] = Math.random() * Math.PI * 2;
    }

    return { positions, targets, phases };
  }, []);

  const smooth = (x: number) => {
    const v = THREE.MathUtils.clamp(x, 0, 1);
    return v * v * (3 - 2 * v);
  };

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    // SCÈNE 1 : ÉVEIL LUMINEUX
    if (particles.current) {
      const geometry = particles.current.geometry;
      const attr = geometry.attributes.position;
      const array = attr.array as Float32Array;

      const convergence = smooth(t / 1.5);
      const opacity = Math.max(0, 1 - smooth((t - 3.5) / 1.2));

      for (let i = 0; i < count; i++) {
        const k = i * 3;
        const phase = particleData.phases[i];

        const x = THREE.MathUtils.lerp(
          particleData.positions[k],
          particleData.targets[k],
          convergence * 0.65
        );

        const y = THREE.MathUtils.lerp(
          particleData.positions[k + 1],
          particleData.targets[k + 1],
          convergence * 0.65
        );

        const z = THREE.MathUtils.lerp(
          particleData.positions[k + 2],
          particleData.targets[k + 2],
          convergence * 0.65
        );

        const drift = Math.sin(t * 1.3 + phase) * 0.025;

        array[k] = THREE.MathUtils.damp(array[k], x + drift, 3, dt);
        array[k + 1] = THREE.MathUtils.damp(array[k + 1], y + drift, 3, dt);
        array[k + 2] = THREE.MathUtils.damp(array[k + 2], z, 3, dt);
      }

      attr.needsUpdate = true;

      const material = particles.current.material as THREE.PointsMaterial;
      material.opacity = opacity;
    }

    // SCÈNE 2 : NAISSANCE DU CRISTAL
    if (crystal.current) {
      const reveal = smooth((t - 0.7) / 1.1);

      crystal.current.visible = t >= 0.7;
      crystal.current.scale.setScalar(reveal);

      crystal.current.rotation.y += dt * 0.12;
      crystal.current.position.y = Math.sin(t * 1.1) * 0.045;
    }

    // SCÈNE 3 : ORBITES LIQUIDES
    if (ring1.current && ring2.current) {
      const reveal = smooth((t - 1.7) / 0.8);

      ring1.current.visible = t >= 1.7;
      ring2.current.visible = t >= 1.7;

      ring1.current.rotation.z += dt * 0.35;
      ring2.current.rotation.z -= dt * 0.22;

      ring1.current.scale.setScalar(reveal);
      ring2.current.scale.setScalar(reveal);

      ring1.current.rotation.x = Math.PI / 2.5 + Math.sin(t * 0.5) * 0.12;
      ring2.current.rotation.x = -Math.PI / 3 + Math.cos(t * 0.4) * 0.12;
    }

    // SCÈNE 4 : RÉVÉLATION DU LOGO
    if (logo.current) {
      const reveal = smooth((t - 2.8) / 0.85);
      const exit = smooth((t - 4.9) / 0.8);

      logo.current.visible = t >= 2.8;
      logo.current.scale.setScalar(reveal * (1 - exit));
      logo.current.position.y = -0.12 + reveal * 0.12 + exit * 0.2;
      logo.current.rotation.y = Math.sin(t * 0.7) * 0.045;
    }

    // SCÈNE 5 : HALO FINAL
    if (halo.current) {
      const progress = smooth((t - 4.8) / 1.1);

      halo.current.visible = t >= 4.8;
      halo.current.scale.setScalar(0.1 + progress * 14);

      const material = halo.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.35 * (1 - progress);
    }

    // Transition finale
    if (t > 6.1 && !completed.current) {
      completed.current = true;
      onComplete();
    }
  });

  return (
    <>
      <color attach="background" args={['#F7FCFF']} />

      <ambientLight intensity={1.5} color="#FFFFFF" />
      <directionalLight
        position={[3, 5, 6]}
        intensity={2.5}
        color="#FFFFFF"
      />
      <pointLight position={[0, 0, 3]} intensity={45} color={SKY} distance={12} />
      <pointLight position={[-3, 2, 1]} intensity={20} color={BLUE} distance={10} />

      {/* PARTICULES CÉLESTES */}
      <points ref={particles}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={particleData.positions.slice()}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color={SKY}
          size={0.025}
          transparent
          opacity={0.8}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* CRISTAL CENTRAL */}
      <group ref={crystal} visible={false}>
        <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.18}>
          <mesh>
            <sphereGeometry args={[0.83, 64, 64]} />
            <meshPhysicalMaterial
              color="#C9EDFF"
              roughness={0.08}
              metalness={0.05}
              transmission={0.75}
              thickness={1.4}
              ior={1.35}
              clearcoat={1}
              clearcoatRoughness={0.05}
              transparent
              opacity={0.9}
            />
          </mesh>

          {/* NOYAU LUMINEUX */}
          <mesh scale={0.65}>
            <sphereGeometry args={[0.8, 48, 48]} />
            <meshBasicMaterial
              color="#B4E5FF"
              transparent
              opacity={0.35}
            />
          </mesh>

          {/* COEUR CRISTALLIN */}
          <mesh scale={0.32}>
            <icosahedronGeometry args={[1, 2]} />
            <meshPhysicalMaterial
              color="#168FFF"
              emissive="#55BFFF"
              emissiveIntensity={0.8}
              roughness={0.12}
              metalness={0.2}
              transmission={0.25}
              clearcoat={1}
            />
          </mesh>

          {/* REFLET CENTRAL */}
          <pointLight position={[0, 0, 1]} color="#FFFFFF" intensity={5} />
        </Float>
      </group>

      {/* ORBITES DE VERRE */}
      <group>
        <mesh ref={ring1} visible={false}>
          <torusGeometry args={[1.3, 0.012, 16, 160]} />
          <meshPhysicalMaterial
            color={SKY}
            emissive={SKY}
            emissiveIntensity={0.8}
            metalness={0.4}
            roughness={0.12}
            transparent
            opacity={0.75}
          />
        </mesh>

        <mesh ref={ring2} visible={false}>
          <torusGeometry args={[1.55, 0.009, 16, 160]} />
          <meshPhysicalMaterial
            color="#A5DFFF"
            emissive={SKY}
            emissiveIntensity={0.5}
            metalness={0.3}
            roughness={0.1}
            transparent
            opacity={0.55}
          />
        </mesh>
      </group>

      {/* LOGO D3 CRISTALLIN */}
      <group ref={logo} visible={false} position={[0, 0, 1.5]}>
        {/* D */}
        <group position={[-0.42, 0, 0]}>
          <RoundedBox args={[0.16, 0.9, 0.15]} radius={0.07} smoothness={4}>
            <meshPhysicalMaterial color={BLUE} metalness={0.15} roughness={0.2} clearcoat={1} />
          </RoundedBox>
          <RoundedBox args={[0.35, 0.15, 0.15]} position={[0.16, 0.38, 0]} radius={0.07}>
            <meshPhysicalMaterial color={SKY} roughness={0.2} clearcoat={1} />
          </RoundedBox>
          <RoundedBox args={[0.35, 0.15, 0.15]} position={[0.16, -0.38, 0]} radius={0.07}>
            <meshPhysicalMaterial color={SKY} roughness={0.2} clearcoat={1} />
          </RoundedBox>
          <RoundedBox args={[0.15, 0.62, 0.15]} position={[0.34, 0, 0]} radius={0.07}>
            <meshPhysicalMaterial color={BLUE} roughness={0.2} clearcoat={1} />
          </RoundedBox>
        </group>

        {/* 3 */}
        <group position={[0.38, 0, 0]}>
          {[-0.37, 0, 0.37].map((y, i) => (
            <RoundedBox
              key={i}
              args={[0.46, 0.14, 0.15]}
              position={[0, y, 0]}
              radius={0.065}
              smoothness={4}
            >
              <meshPhysicalMaterial color={i === 1 ? SKY : BLUE} roughness={0.2} clearcoat={1} />
            </RoundedBox>
          ))}
          <RoundedBox args={[0.14, 0.72, 0.15]} position={[0.2, 0, 0]} radius={0.065}>
            <meshPhysicalMaterial color={BLUE} roughness={0.2} clearcoat={1} />
          </RoundedBox>
        </group>
      </group>

      {/* ONDE LUMINEUSE FINALE */}
      <mesh ref={halo} visible={false} position={[0, 0, 0]}>
        <ringGeometry args={[0.98, 1, 128]} />
        <meshBasicMaterial
          color={SKY}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}
