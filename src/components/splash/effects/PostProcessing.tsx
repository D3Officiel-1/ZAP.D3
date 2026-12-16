
'use client';

import { Bloom, EffectComposer, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { Vector2 } from 'three';

export function PostProcessing() {
  return (
    <EffectComposer disableNormalPass>
      <Bloom 
        intensity={2.0} 
        luminanceThreshold={0.15} 
        luminanceSmoothing={0.8} 
        mipmapBlur 
      />
      <ChromaticAberration 
        offset={new Vector2(0.0015, 0.0015)} 
      />
      <Vignette eskil={false} offset={0.05} darkness={0.4} />
    </EffectComposer>
  );
}
