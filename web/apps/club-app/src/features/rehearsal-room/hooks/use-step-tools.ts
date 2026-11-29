import type { NudgeDirection } from '@furria/studio/line-steps';
import { endRangeOf, nudgedWithin, splitSecondsOf, startRangeOf } from '@furria/studio/line-steps';
import type { TimedStudioStep, TimelineRange } from '@furria/studio/music-timeline';
import { stepEightsOf } from '@furria/studio/rehearsal-model';
import { stepNumberOf } from '@furria/studio/step-names';
import type { StepBorderSide } from '@furria/studio/studio-changes';
import { stepTitleOf } from '@furria/studio/timeline-step-copy';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import type { KkRehearsalEditorMove, KkRehearsalEditorTone } from '@furria/ui/KkRehearsalEditor';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import {
  borderCheckedOf,
  borderMovedOf,
  checkFactOf,
  earlierLabelOf,
  laterLabelOf,
  mergedStepsOf,
  STEPS_MERGED,
  stepDeletedOf,
  stepSplitOf,
} from '../edit-copy';
import { lineStepsOf } from '../edit-view';
import { eightsTextOf } from '../rehearsal-copy';
import type { NamingTarget } from './use-naming';
import type { PartMenu } from './use-step-parts';
import { useStepParts } from './use-step-parts';

export interface BorderShift {
  border: StepBorderSide;
  earlier: KkRehearsalEditorMove;
  later: KkRehearsalEditorMove;
}

export interface StepMenu {
  open: boolean;
  title: string;
  mergeNumber: number | null;
  part: PartMenu;
  close: () => void;
  rename: () => void;
  swap: (() => void) | null;
  merge: () => void;
  remove: () => void;
}

export interface StepTools {
  number: number;
  title: string;
  fact: string | null;
  factTone: KkRehearsalEditorTone;
  check: StepBorderSide | null;
  splitLocked: boolean;
  shift: BorderShift;
  menu: StepMenu;
  openMenu: () => void;
  openFormation: () => void;
  split: () => void;
  fits: () => void;
}

const checkOf = (step: TimedStudioStep): StepBorderSide | null => {
  if (step.startNeedsCheck) {
    return 'start';
  }

  return step.endNeedsCheck ? 'end' : null;
};

const factOf = (check: StepBorderSide | null, eightsText: string): string | null => {
  if (check !== null) {
    return checkFactOf(check);
  }

  return eightsText === '' ? null : eightsText;
};

const shiftRangeOf = (
  steps: readonly TimedStudioStep[],
  stepId: number,
  border: StepBorderSide,
  length: number,
): TimelineRange | null =>
  border === 'start' ? startRangeOf(steps, stepId) : endRangeOf(steps, stepId, length);

export const useStepTools = (
  step: TimedStudioStep,
  startNaming: (target: NamingTarget) => void,
): StepTools => {
  const { playback, edits, routes } = useEditor();
  const { player, countMarks, length, steps } = playback;
  const [menuOpen, setMenuOpen] = useState(false);
  const lineSteps = lineStepsOf(steps);
  const closeMenu = (): void => {
    setMenuOpen(false);
  };
  const closingMenu =
    (action: () => void): (() => void) =>
    () => {
      closeMenu();
      action();
    };
  const number = stepNumberOf(steps, step.stepId);
  const part = useStepParts(step, number, startNaming, closeMenu);
  const title = stepTitleOf(number, step.name);
  const check = checkOf(step);
  const border: StepBorderSide = check ?? 'end';
  const borderSeconds = border === 'start' ? step.startSeconds : step.endSeconds;
  const range = shiftRangeOf(lineSteps, step.stepId, border, length);
  const canSplit = usePlaybackSelection(
    player,
    (seconds) => splitSecondsOf(step, countMarks, seconds) !== null,
  );
  const index = lineSteps.findIndex((candidate) => candidate.stepId === step.stepId);
  const hasNext = lineSteps[index + 1] !== undefined;
  const eightsText = eightsTextOf(
    stepEightsOf(countMarks, { start: step.startSeconds, end: step.endSeconds }),
  );

  const moveOf = (direction: NudgeDirection, label: string): KkRehearsalEditorMove => {
    const atSeconds =
      range === null ? null : nudgedWithin(countMarks, borderSeconds, direction, range);

    return {
      label,
      onPress:
        atSeconds === null
          ? null
          : () => {
              edits.change(
                border === 'start'
                  ? { kind: 'stepMove', stepId: step.stepId, atSeconds }
                  : { kind: 'stepEnd', stepId: step.stepId, atSeconds },
                borderMovedOf(border, number),
              );
            },
    };
  };

  return {
    number,
    title,
    fact: factOf(check, eightsText),
    factTone: check === null ? 'quiet' : 'gold',
    check,
    splitLocked: !canSplit,
    shift: {
      border,
      earlier: moveOf(-1, earlierLabelOf(border)),
      later: moveOf(1, laterLabelOf(border)),
    },
    menu: {
      open: menuOpen,
      title,
      mergeNumber: hasNext ? number + 1 : null,
      part,
      close: closeMenu,
      rename: closingMenu(() => {
        startNaming({ kind: 'step', stepId: step.stepId, number, name: step.name });
      }),
      swap:
        lineSteps.length > 1
          ? closingMenu(() => {
              routes.openSwap(step.stepId);
            })
          : null,
      merge: closingMenu(() => {
        edits.change(
          { kind: 'stepMerge', stepId: step.stepId },
          STEPS_MERGED,
          mergedStepsOf(number),
        );
      }),
      remove: closingMenu(() => {
        edits.change({ kind: 'stepDelete', stepId: step.stepId }, stepDeletedOf(number));
      }),
    },
    openMenu: () => {
      player.pause();
      setMenuOpen(true);
    },
    openFormation: () => {
      player.pause();
      routes.openPicture(step.stepId);
    },
    split: () => {
      const atSeconds = splitSecondsOf(step, countMarks, player.position());
      if (atSeconds !== null) {
        edits.change(
          { kind: 'stepSplit', stepId: step.stepId, newStepId: edits.newLocalId(), atSeconds },
          stepSplitOf(number),
        );
      }
    },
    fits: () => {
      if (check !== null) {
        edits.change(
          { kind: 'stepCheck', stepId: step.stepId, border: check },
          borderCheckedOf(check, number),
        );
      }
    },
  };
};
