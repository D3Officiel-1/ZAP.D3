'use client';

import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';

export function CinematicCamera({ stage }: { stage: string }) {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null!);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (stage === 'origin') {
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, 18, 0.03);
      cameraRef.current.lookAt(0, 0, 0);
    } else if (stage === 'reveal') {
      // Zoom rapide et inclinaison spectaculaire
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, 8, 0.06);
      cameraRef.current.position.x = Math.sin(time * 0.8) * 3;
      cameraRef.current.position.y = Math.cos(time * 0.8) * 2;
      cameraRef.current.lookAt(0, 0, 0);
    } else if (['identity', 'signature', 'ready'].includes(stage)) {
      // Travelling arrière majestueux
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, 12, 0.02);
      cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, 2.5, 0.02);
      cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, state.mouse.x * 2, 0.05);
      cameraRef.current.lookAt(0, 0.8, 0);
    } else if (stage === 'exit') {
      // Plongée dimensionnelle finale
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, 1, 0.08);
      cameraRef.current.fov = THREE.MathUtils.lerp(cameraRef.current.fov, 140, 0.06);
      cameraRef.current.updateProjectionMatrix();
      cameraRef.current.lookAt(0, 0, 0);
    }
  });

  return (
    <PerspectiveCamera 
      ref={cameraRef} 
      makeDefault 
      position={[0, 0, 25]} 
      fov={45} 
    />
  );
}
