'use client';

import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Stage, STAGE_INDEX } from '../../stage';

export function CinematicCamera({ stage }: { stage: Stage }) {
  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const t = state.clock.elapsedTime;
    const idx = STAGE_INDEX[stage];

    let tx = 0, ty = 0, tz = 25, fov = 45, lambda = 1.8;

    switch (stage) {
      case 'origin':
        tz = 30; tx = Math.sin(t * 0.2) * 2;
        break;
      case 'reveal':
        tz = 18; fov = 40; lambda = 1.2;
        break;
      case 'identity':
      case 'signature':
      case 'ready':
        tz = 14; 
        tx = state.pointer.x * 2;
        ty = state.pointer.y * 1.5;
        fov = 38;
        lambda = 2.5;
        break;
      case 'exit':
        tz = 1; fov = 130; lambda = 3.5;
        break;
    }

    cam.position.x = THREE.MathUtils.damp(cam.position.x, tx, lambda, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, ty, lambda, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, tz, lambda, dt);

    const nextFov = THREE.MathUtils.damp(cam.fov, fov, lambda, dt);
    if (Math.abs(nextFov - cam.fov) > 0.01) {
      cam.fov = nextFov;
      cam.updateProjectionMatrix();
    }

    cam.lookAt(0, 0, 0);
  });

  return null;
}
