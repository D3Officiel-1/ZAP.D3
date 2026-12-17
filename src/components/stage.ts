
export type Stage = 'blank' | 'drawing' | 'pause' | 'morph' | 'text' | 'exit';

export const STAGE_INDEX: Record<Stage, number> = {
  blank: 0,
  drawing: 1,
  pause: 2,
  morph: 3,
  text: 4,
  exit: 5,
};

export const PRIMARY = '#FF9500';
export const WHITE = '#FFFFFF';
