import { stepEightsOf } from '@furria/studio/rehearsal-model';
import { stepNumberOf } from '@furria/studio/step-names';
import { stepTitleOf } from '@furria/studio/timeline-step-copy';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { useEditor } from '../edit-context';
import { NO_MUSIC, NO_STEP_HERE } from '../edit-copy';
import type { ChainSong } from '../edit-view';
import { chainSongAt } from '../edit-view';
import { eightsTextOf } from '../rehearsal-copy';

export interface LineContext {
  number: number | null;
  title: string;
  fact: string | null;
}

export const useLineContext = (chain: readonly ChainSong[]): LineContext => {
  const { playback, practice } = useEditor();
  const songName = usePlaybackSelection(
    playback.player,
    (seconds) => chainSongAt(chain, seconds)?.name ?? null,
  );
  const { step } = practice;

  if (chain.length === 0) {
    return { number: null, title: NO_MUSIC, fact: null };
  }
  if (step === null || step.startSeconds === null || step.endSeconds === null) {
    return { number: null, title: songName ?? '', fact: NO_STEP_HERE };
  }

  const number = stepNumberOf(playback.steps, step.stepId);
  const eightsText = eightsTextOf(
    stepEightsOf(playback.countMarks, { start: step.startSeconds, end: step.endSeconds }),
  );

  return {
    number,
    title: stepTitleOf(number, step.name),
    fact: eightsText === '' ? null : eightsText,
  };
};
