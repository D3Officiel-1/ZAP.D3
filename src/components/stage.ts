export type Stage = 'origin' | 'reveal' | 'identity' | 'signature' | 'ready' | 'exit';

/** Index ordonné : pratique pour comparer ("stage >= identity"). */
export const STAGE_INDEX: Record<Stage, number> = {
  origin: 0,
  reveal: 1,
  identity: 2,
  signature: 3,
  ready: 4,
  exit: 5,
};

export const INK = '#0E0E12';
export const IVORY = '#F4F1EA';
