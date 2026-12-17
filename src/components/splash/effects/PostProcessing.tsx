'use client';

import { EffectComposer, Vignette, Noise, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { Vector2 } from 'three';

/**
 * Pipeline de post-traitement minimaliste et performant pour iPhone.
 */
export function PostProcessing() {
  return (
    <EffectComposer disableNormalPass multisampling={0}>
      <ChromaticAberration
        offset={new Vector2(0.0008, 0.0008)}
        radialModulation={false}
      />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.05} />
      <Vignette eskil={false} offset={0.4} darkness={0.1} />
    </EffectComposer>
  );
}
