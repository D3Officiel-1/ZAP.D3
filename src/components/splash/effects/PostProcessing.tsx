'use client';

import { Bloom, EffectComposer, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { Vector2 } from 'three';

export function PostProcessing() {
  return (
    <EffectComposer disableNormalPass multisampling={4}>
      <Bloom 
        intensity={2.5} 
        luminanceThreshold={0.1} 
        luminanceSmoothing={0.9} 
        mipmapBlur 
      />
      <ChromaticAberration 
        offset={new Vector2(0.002, 0.002)} 
        radialModulation={true}
        modulationOffset={0.5}
      />
      <Noise opacity={0.05} />
      <Vignette eskil={false} offset={0.1} darkness={0.7} />
    </EffectComposer>
  );
}
