import type { StageSummary } from '@furria/studio/practice-stage';
import type { OwnCue } from '@furria/studio/practice-way';

export const PRACTICE_LABEL = 'Üben';
export const PRACTICE_NO_STEPS = 'Noch keine Schritte';
export const PRACTICE_GAP = 'Noch ohne Schritt';
export const PRACTICE_LOAD_FAILED = 'Die Musik lädt gerade nicht. Versuch es gleich noch einmal.';
export const PRACTICE_STAGE_LABEL = 'Bühne aus deiner Sicht, das Publikum oben';
export const PRACTICE_FRONT = 'Publikum';
export const PRACTICE_PLAY = 'Abspielen';
export const PRACTICE_PAUSE = 'Anhalten';
export const PRACTICE_BACK = 'Zum Anfang des Schritts';
export const PRACTICE_FORWARD = 'Nächster Schritt';
export const PRACTICE_FULLSCREEN = 'Vollbild';
export const PRACTICE_FULLSCREEN_EXIT = 'Vollbild beenden';
export const PRACTICE_NOW = 'jetzt';
export const rateTextOf = (percent: number): string => `${percent} %`;

export const rateLabelOf = (percent: number): string => `Tempo ${percent} %, tippen für langsamer`;

export const cueTextOf = (cue: OwnCue): string =>
  cue.tone === 'now' ? PRACTICE_NOW : `in ${cue.counts}`;

const spotListOf = (numbers: readonly number[]): string => {
  const shown = numbers.map(String);
  const last = shown.pop();

  return shown.length === 0 ? (last ?? '') : `${shown.join(', ')} und ${last}`;
};

export const openSpotsTextOf = (open: readonly number[]): string | null => {
  if (open.length === 0) {
    return null;
  }

  return open.length === 1 ? `Platz ${open[0]} frei` : `Plätze ${spotListOf(open)} frei`;
};

export const practiceStageLabelOf = (summary: StageSummary): string =>
  [
    PRACTICE_STAGE_LABEL,
    summary.own === null ? null : `Du stehst auf Platz ${summary.own}`,
    openSpotsTextOf(summary.open),
  ]
    .filter((part) => part !== null)
    .join('. ');
