'use client';

import { EffectComposer, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { Vector2 } from 'three';

export function PostProcessing() {
  return (
    <EffectComposer disableNormalPass multisampling={4}>
      <ChromaticAberration
        offset={new Vector2(0.0008, 0.0008)}
        radialModulation
        modulationOffset={0.5}
      />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.15} />
      <Vignette eskil={false} offset={0.4} darkness={0.2} />
    </EffectComposer>
  );
}
