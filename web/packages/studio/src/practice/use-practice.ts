import type { TimelineRange } from '@furria/studio/music-timeline';
import { stepRangeOf } from '@furria/studio/music-timeline';
import {
  PRACTICE_GAP,
  PRACTICE_LOAD_FAILED,
  PRACTICE_NO_STEPS,
  PRACTICE_PAUSE,
  PRACTICE_PLAY,
  rateLabelOf,
  rateTextOf,
} from '@furria/studio/practice-copy';
import type { SkipDirection } from '@furria/studio/practice-stepping';
import {
  followingStepOf,
  hasTimedSteps,
  nextRateOf,
  ratePercentOf,
  shownStepOf,
  skipTargetOf,
} from '@furria/studio/practice-stepping';
import { shownStepNameOf, stepNumberOf } from '@furria/studio/step-names';
import type { StudioStep } from '@furria/studio/studio-schemas';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import { useScreenWakeLock } from '@furria/studio/use-screen-wake-lock';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';

const NO_STEP_KEY = 'none';
const GAP_KEY = 'gap';

export interface Practice {
  step: StudioStep | null;
  following: StudioStep | null;
  stepKey: string;
  stepName: string;
  note: string | null;
  playing: boolean;
  playLabel: string;
  canPlay: boolean;
  canStep: boolean;
  canLoop: boolean;
  loop: TimelineRange | null;
  looping: boolean;
  rate: number;
  percent: number;
  rateText: string;
  rateLabel: string;
  slowed: boolean;
  toggle: () => void;
  skip: (direction: SkipDirection) => void;
  slowDown: () => void;
  setRate: (rate: number) => void;
  jumpTo: (stepId: number) => void;
  seekTo: (seconds: number) => void;
  loopStep: (stepId: number) => void;
}

const sameRange = (left: TimelineRange | null, right: TimelineRange | null): boolean =>
  left !== null && right !== null && left.start === right.start && left.end === right.end;

export const usePractice = (playback: StudioPlayback): Practice => {
  const { player, steps, state, controls } = playback;
  useScreenWakeLock(state.playing);
  const stepId = usePlaybackSelection(
    player,
    (seconds) => shownStepOf(steps, seconds)?.stepId ?? null,
  );
  const followingId = usePlaybackSelection(
    player,
    (seconds) => followingStepOf(steps, seconds)?.stepId ?? null,
  );
  const step = steps.find((candidate) => candidate.stepId === stepId) ?? null;
  const following = steps.find((candidate) => candidate.stepId === followingId) ?? null;
  const stepped = hasTimedSteps(steps);
  const gapName = stepped ? PRACTICE_GAP : PRACTICE_NO_STEPS;
  const gapKey = stepped ? `${GAP_KEY}-${followingId ?? NO_STEP_KEY}` : NO_STEP_KEY;
  const percent = ratePercentOf(state.rate);
  const stepOf = (id: number): StudioStep | null =>
    steps.find((candidate) => candidate.stepId === id) ?? null;

  const carryLoopTo = (target: StudioStep): void => {
    if (player.state().loop !== null) {
      player.setLoop(stepRangeOf(target));
    }
  };

  const land = (target: StudioStep): void => {
    carryLoopTo(target);
    player.seek(target.startSeconds ?? 0);
  };

  return {
    step,
    following,
    stepKey: step === null ? gapKey : String(step.stepId),
    stepName:
      step === null ? gapName : shownStepNameOf(step.name, stepNumberOf(steps, step.stepId)),
    note: state.load === 'failed' ? PRACTICE_LOAD_FAILED : null,
    playing: state.playing,
    playLabel: state.playing ? PRACTICE_PAUSE : PRACTICE_PLAY,
    canPlay: state.load === 'ready',
    canStep: stepped,
    canLoop: step !== null,
    loop: state.loop,
    looping: state.loop !== null,
    rate: state.rate,
    percent,
    rateText: rateTextOf(percent),
    rateLabel: rateLabelOf(percent),
    slowed: state.rate < 1,
    toggle: controls.toggle,
    skip: (direction) => {
      const target = skipTargetOf(steps, player.position(), direction);
      if (target !== null) {
        land(target);
      }
    },
    slowDown: () => {
      controls.setRate(nextRateOf(player.state().rate));
    },
    setRate: controls.setRate,
    jumpTo: (id) => {
      const target = stepOf(id);
      if (target !== null) {
        land(target);
      }
    },
    seekTo: (seconds) => {
      const target = shownStepOf(steps, seconds);
      if (target !== null) {
        carryLoopTo(target);
      }
      player.seek(seconds);
    },
    loopStep: (id) => {
      const target = stepOf(id);
      const range = target === null ? null : stepRangeOf(target);
      if (range === null || sameRange(player.state().loop, range)) {
        player.setLoop(null);
        return;
      }
      player.setLoop(range);
      player.seek(range.start);
    },
  };
};
