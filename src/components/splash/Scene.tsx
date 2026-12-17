
'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, ContactShadows, PerspectiveCamera, Environment, PresentationControls } from '@react-three/drei';
import * as THREE from 'three';

export function Scene({ onComplete }: { onComplete: () => void }) {
  const ingotRef = useRef<THREE.Group>(null);
  const dataRef = useRef<THREE.Group>(null);

  // Animation cinématique
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ingotRef.current) {
      ingotRef.current.rotation.y = t * 0.4;
      ingotRef.current.position.y = Math.sin(t * 0.5) * 0.2;
    }
    if (dataRef.current) {
      dataRef.current.rotation.y = -t * 0.15;
    }
    
    // Zoom progressif de la caméra
    state.camera.position.z = 7 - Math.min(t * 0.5, 2);
    state.camera.lookAt(0, 0, 0);

    // Sortie automatique après 4.5 secondes
    if (t > 4.5) onComplete();
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 7]} fov={35} />
      
      {/* Éclairage Studio Haut de Gamme */}
      <ambientLight intensity={0.4} />
      <spotLight position={[5, 10, 5]} angle={0.25} penumbra={1} intensity={3} color="#ffffff" castShadow />
      <pointLight position={[-5, -5, -2]} intensity={1.5} color="#FFD700" />
      
      <PresentationControls
        global
        config={{ mass: 2, tension: 500 }}
        snap={{ mass: 4, tension: 1500 }}
        rotation={[0, 0.3, 0]}
        polar={[-Math.PI / 4, Math.PI / 4]}
        azimuth={[-Math.PI / 4, Math.PI / 4]}
      >
        <group ref={ingotRef}>
          {/* LE LINGOT D'OR MASSIF (Symbole de Finance) */}
          <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[2.5, 0.8, 1.2]} />
              <meshStandardMaterial 
                color="#f2b134" 
                metalness={1} 
                roughness={0.15}
                envMapIntensity={2}
              />
            </mesh>
            
            {/* Effet de brillance sur les arêtes */}
            <mesh scale={[1.02, 1.02, 1.02]}>
              <boxGeometry args={[2.5, 0.8, 1.2]} />
              <meshStandardMaterial 
                color="#ffffff" 
                wireframe 
                transparent 
                opacity={0.1}
              />
            </mesh>
          </Float>
        </group>

        {/* ANNEAU DE DONNÉES (Finance Digitale) */}
        <group ref={dataRef}>
          <FinancialGrid count={40} radius={4} />
        </group>
      </PresentationControls>

      {/* Ombre douce au sol */}
      <ContactShadows 
        position={[0, -2.5, 0]} 
        opacity={0.4} 
        scale={10} 
        blur={2} 
        far={4.5} 
      />
    </>
  );
}

function FinancialGrid({ count, radius }: { count: number; radius: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      temp.push({
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        y: (Math.random() - 0.5) * 2,
        s: 0.05 + Math.random() * 0.1,
        speed: 0.1 + Math.random() * 0.2
      });
    }
    return temp;
  }, [count, radius]);

  useFrame((state) => {
    const dummy = new THREE.Object3D();
    const t = state.clock.getElapsedTime();
    particles.forEach((p, i) => {
      dummy.position.set(p.x, p.y + Math.sin(t * p.speed) * 0.5, p.z);
      dummy.scale.set(p.s, p.s, p.s);
      dummy.rotation.set(t, t * 0.5, 0);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[new THREE.BoxGeometry(), null as any, count]}>
      <meshStandardMaterial color="#FFD700" metalness={1} roughness={0.1} />
    </instancedMesh>
  );
}
