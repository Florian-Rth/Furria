import type { NudgeDirection, StepTaps } from '@furria/studio/line-steps';
import {
  closedTaps,
  nudgedTaps,
  openStartOf,
  stepTapsAt,
  tappedAt,
  tappedSpansOf,
  tapReachesTheLimit,
} from '@furria/studio/line-steps';
import { nearBorder } from '@furria/studio/step-borders';
import { usePlaybackSelection } from '@furria/studio/use-playback-seconds';
import type { KkRehearsalEditorMove } from '@furria/ui/KkRehearsalEditor';
import { useEffect, useState } from 'react';
import { useEditor } from '../edit-context';
import {
  earlierLabelOf,
  laterLabelOf,
  newStepsOf,
  stepsMadeOf,
  tappedTagOf,
  tapsTitleOf,
} from '../edit-copy';
import type { DraftSpan } from '../edit-view';
import { lineStepsOf, stepsBeforeOf } from '../edit-view';
import type { BorderShift } from './use-step-tools';

const FLASH_SHOWN_MS = 1200;
const DRAFT_KEY_BASE = -1_000_000;
const TAPPED_BORDER = 'end';

interface TapFlash {
  key: string;
  seconds: number;
  tag: string;
}

export interface TapDraft {
  spans: readonly DraftSpan[];
  open: number | null;
  flash: TapFlash | null;
  tag: string | null;
}

export interface StepTapsView {
  title: string;
  number: number | null;
  fact: string | null;
  tapLocked: boolean;
  shift: BorderShift;
  draft: TapDraft;
  tap: () => void;
  done: () => void;
  cancel: () => void;
}

export const useStepTaps = (from: number | null, onLeave: () => void): StepTapsView | null => {
  const { playback, edits } = useEditor();
  const { player, countMarks, length, steps, state } = playback;
  const lineSteps = lineStepsOf(steps);
  const [taps, setTaps] = useState<StepTaps | null>(() =>
    stepTapsAt(lineSteps, countMarks, length, from ?? player.position()),
  );
  const [flash, setFlash] = useState<TapFlash | null>(null);
  const past = usePlaybackSelection(
    player,
    (seconds) => taps !== null && tapReachesTheLimit(taps, seconds),
  );
  const canTap = usePlaybackSelection(
    player,
    (seconds) => taps !== null && tappedAt(taps, countMarks, seconds) !== null,
  );
  const limit = taps?.limit ?? null;

  if (past && taps !== null && !taps.closed) {
    setTaps(closedTaps(taps));
  }

  useEffect(() => {
    if (past && state.playing && limit !== null) {
      player.pause();
      player.seek(limit);
    }
  }, [past, state.playing, limit, player]);

  useEffect(() => {
    if (flash === null) {
      return;
    }
    const timer = setTimeout(() => {
      setFlash(null);
    }, FLASH_SHOWN_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [flash]);

  if (taps === null) {
    return null;
  }

  const before = stepsBeforeOf(lineSteps, taps.start);
  const spans = tappedSpansOf(taps);
  const open = openStartOf(taps);
  const openNumber = before + spans.length + 1;
  const draftSpans = spans.map(
    (range, index): DraftSpan => ({
      key: DRAFT_KEY_BASE - index,
      number: before + index + 1,
      range,
    }),
  );
  const leave = (): void => {
    player.pause();
    onLeave();
  };
  const moveOf = (direction: NudgeDirection, label: string): KkRehearsalEditorMove => {
    const nudged = nudgedTaps(taps, countMarks, direction);

    return {
      label,
      onPress:
        nudged === null
          ? null
          : () => {
              setTaps(nudged);
            },
    };
  };

  return {
    title: tapsTitleOf(open, taps.limit, length),
    number: open === null ? null : openNumber,
    fact: newStepsOf(spans.length),
    tapLocked: !canTap,
    shift: {
      border: TAPPED_BORDER,
      earlier: moveOf(-1, earlierLabelOf(TAPPED_BORDER)),
      later: moveOf(1, laterLabelOf(TAPPED_BORDER)),
    },
    draft: {
      spans: draftSpans,
      open,
      flash,
      tag: flash?.tag ?? (open === null ? null : String(openNumber)),
    },
    tap: () => {
      const tapped = tappedAt(taps, countMarks, player.position());
      const at = tapped?.ends.at(-1);
      if (tapped === null || at === undefined) {
        return;
      }
      const count = countMarks.find((mark) => nearBorder(mark.seconds, at))?.count ?? null;
      setTaps(tapped);
      setFlash({
        key: `${tapped.ends.length}:${at}`,
        seconds: at,
        tag: tappedTagOf(before + tapped.ends.length, count),
      });
      player.click();
      if (tapped.closed) {
        player.pause();
      }
    },
    done: () => {
      if (spans.length > 0) {
        edits.change(
          {
            kind: 'stepsAdd',
            steps: spans.map((span) => ({
              stepId: edits.newLocalId(),
              startSeconds: span.start,
              endSeconds: span.end,
            })),
          },
          stepsMadeOf(spans.length),
        );
      }
      leave();
    },
    cancel: leave,
  };
};
