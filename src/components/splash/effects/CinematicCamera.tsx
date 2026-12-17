'use client';

import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Stage } from '../../stage';

/**
 * Caméra pilotée par damping (indépendant du framerate).
 */
export function CinematicCamera({ stage }: { stage: Stage }) {
  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const t = state.clock.elapsedTime;
    const px = state.pointer.x;
    const py = state.pointer.y;

    let tx = 0, ty = 0, tz = 20, fov = 45, lookY = 0, lambda = 2.2;

    switch (stage) {
      case 'origin':
        tz = 24; tx = Math.sin(t * 0.3) * 1.5; ty = 1;
        break;
      case 'reveal':
        tz = 14; tx = Math.sin(t * 0.9) * 3; ty = Math.cos(t * 0.9) * 2; lambda = 1.6;
        break;
      case 'identity':
      case 'signature':
      case 'ready':
        tz = stage === 'identity' ? 13 : 11.5;
        tx = px * 1.6; ty = 0.6 + py * 0.8; lookY = 0.2; lambda = 2.6;
        break;
      case 'exit':
        tz = 0.8; fov = 125; lambda = 3.2;
        break;
    }

    cam.position.x = THREE.MathUtils.damp(cam.position.x, tx, lambda, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, ty, lambda, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, tz, lambda, dt);

    const nextFov = THREE.MathUtils.damp(cam.fov, fov, lambda, dt);
    if (Math.abs(nextFov - cam.fov) > 0.001) {
      cam.fov = nextFov;
      cam.updateProjectionMatrix();
    }

    cam.lookAt(0, lookY, 0);
  });

  return null;
}
