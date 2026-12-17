'use client';

import { EffectComposer, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { Vector2 } from 'three';

/**
 * Pipeline de post-traitement optimisé.
 * Le multisampling est désactivé pour mobile car il est extrêmement coûteux.
 */
export function PostProcessing() {
  return (
    <EffectComposer disableNormalPass multisampling={0}>
      <ChromaticAberration
        offset={new Vector2(0.0006, 0.0006)}
        radialModulation
        modulationOffset={0.4}
      />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.1} />
      <Vignette eskil={false} offset={0.35} darkness={0.15} />
    </EffectComposer>
  );
}
