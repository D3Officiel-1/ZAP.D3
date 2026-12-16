
'use client';

import { Bloom, EffectComposer, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { Vector2 } from 'three';

export function PostProcessing() {
  return (
    <EffectComposer disableNormalPass>
      <Bloom 
        intensity={1.5} 
        luminanceThreshold={0.2} 
        luminanceSmoothing={0.9} 
        mipmapBlur 
      />
      <ChromaticAberration 
        offset={new Vector2(0.001, 0.001)} 
      />
      <Vignette eskil={false} offset={0.1} darkness={0.5} />
    </EffectComposer>
  );
}
