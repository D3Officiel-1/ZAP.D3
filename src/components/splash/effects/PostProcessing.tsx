'use client';

import { EffectComposer, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { Vector2 } from 'three';

/**
 * Post-process version claire : pas de Bloom (il lave l'ivoire),
 * mais grain argentique en soft-light, aberration radiale et vignette très légère.
 */
export function PostProcessing() {
  return (
    <EffectComposer disableNormalPass multisampling={4}>
      <ChromaticAberration
        offset={new Vector2(0.0012, 0.0012)}
        radialModulation
        modulationOffset={0.4}
      />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.35} />
      <Vignette eskil={false} offset={0.35} darkness={0.28} />
    </EffectComposer>
  );
}
