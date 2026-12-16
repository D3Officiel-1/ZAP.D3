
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
      // Zoom lent en entrée
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, 5, 0.02);
    } else if (stage === 'reveal' || stage === 'identity') {
      // Mouvement orbital subtil
      cameraRef.current.position.x = Math.sin(time * 0.5) * 0.5;
      cameraRef.current.position.y = Math.cos(time * 0.5) * 0.5;
      cameraRef.current.lookAt(0, 0, 0);
    }
  });

  return (
    <PerspectiveCamera 
      ref={cameraRef} 
      makeDefault 
      position={[0, 0, 10]} 
      fov={45} 
    />
  );
}
