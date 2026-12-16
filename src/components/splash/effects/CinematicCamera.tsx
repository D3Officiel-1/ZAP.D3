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
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, 8, 0.05);
      cameraRef.current.lookAt(0, 0, 0);
    } else if (stage === 'reveal') {
      // Zoom rapide et inclinaison
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, 5, 0.08);
      cameraRef.current.position.x = Math.sin(time * 0.5) * 1.5;
      cameraRef.current.lookAt(0, 0, 0);
    } else if (['identity', 'signature', 'ready'].includes(stage)) {
      // Recul lent pour laisser place au texte
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, 9, 0.02);
      cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, 1.5, 0.02);
      cameraRef.current.lookAt(0, 0.5, 0);
    } else if (stage === 'exit') {
      // Plongée finale vers le centre
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, 2, 0.1);
      cameraRef.current.fov = THREE.MathUtils.lerp(cameraRef.current.fov, 100, 0.05);
      cameraRef.current.updateProjectionMatrix();
    }
  });

  return (
    <PerspectiveCamera 
      ref={cameraRef} 
      makeDefault 
      position={[0, 0, 12]} 
      fov={45} 
    />
  );
}
