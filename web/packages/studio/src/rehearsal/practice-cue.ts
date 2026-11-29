import type { OwnCue } from '@furria/studio/practice-way';

const NOW = 0;

export const cueCountOf = (cue: OwnCue | null): number | null => {
  if (cue === null) {
    return null;
  }

  return cue.tone === 'now' ? NOW : cue.counts;
};

export const cueOfCount = (count: number | null): OwnCue | null => {
  if (count === null) {
    return null;
  }

  return count === NOW ? { tone: 'now' } : { tone: 'soon', counts: count };
};
