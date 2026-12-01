import type { LooseStep } from '@furria/studio/step-return';
import { stepReturnOf } from '@furria/studio/step-return';
import { songSettingsOf } from '@furria/studio/studio-music';
import type { KkRehearsalEditorLooseKey } from '@furria/ui/KkRehearsalEditor';
import { useState } from 'react';
import type { SongCutWrite } from '../api';
import {
  BRING_BACK,
  bringBackLabelOf,
  deleteLabelOf,
  looseDeletedOf,
  looseLengthOf,
  STEP_DELETE,
  stepsBroughtBackOf,
  UNNAMED_LOOSE_STEP,
} from '../edit-copy';
import type { ChainSong, LooseCaption, LooseChip } from '../edit-view';
import { looseCaptionOf, looseChipsOf, looseSameFileLengthOf } from '../edit-view';
import type { EditorScreen } from './use-editor-screen';

export interface LooseRow {
  key: number;
  title: string;
  meta: string | null;
  bringBack: KkRehearsalEditorLooseKey | null;
  remove: KkRehearsalEditorLooseKey;
}

export interface EditorLoose {
  chips: readonly LooseChip[];
  selected: LooseChip | null;
  caption: LooseCaption | null;
  select: (key: string) => void;
  unselect: () => void;
  busy: boolean;
  bringBack: () => void;
  remove: () => void;
  listOpen: boolean;
  openList: () => void;
  closeList: () => void;
  rows: readonly LooseRow[];
}

const NO_STEPS: readonly number[] = [];

const holdsAny = (chip: LooseChip, stepIds: readonly number[]): boolean =>
  chip.steps.some((step) => stepIds.includes(step.stepId));

export const useLooseSteps = (screen: EditorScreen, chain: readonly ChainSong[]): EditorLoose => {
  const { full, undo, writes, looseWrites } = screen;
  const chips = looseChipsOf(full, chain);
  const [selectedIds, setSelectedIds] = useState<readonly number[]>(NO_STEPS);
  const [listWanted, setListWanted] = useState(false);
  const selected = chips.find((chip) => holdsAny(chip, selectedIds)) ?? null;
  const busy = [...Object.values(looseWrites), ...Object.values(writes)].some(
    (write) => write.isPending,
  );
  if (selected === null && selectedIds.length > 0) {
    setSelectedIds(NO_STEPS);
    setListWanted(false);
  }

  const unselect = (): void => {
    setSelectedIds(NO_STEPS);
    setListWanted(false);
  };

  const bringBackSteps = (steps: readonly LooseStep[]): void => {
    const plan = stepReturnOf(full.songs, steps);
    if (plan === null) {
      return;
    }
    const cuts = full.songs.flatMap((song): SongCutWrite[] =>
      plan.widen.some((widening) => widening.songId === song.songId)
        ? [{ songId: song.songId, settings: songSettingsOf(song) }]
        : [],
    );
    undo.clear();
    void looseWrites.bringBack
      .mutateAsync(plan)
      .then((added) => {
        undo.offer({
          text: stepsBroughtBackOf(steps.length),
          fact: null,
          run: () => looseWrites.unbringBack.mutateAsync({ added, cuts }),
        });
      })
      .catch(() => undefined);
  };

  const removeSteps = (steps: readonly LooseStep[]): void => {
    undo.clear();
    void looseWrites.remove
      .mutateAsync(steps.map((step) => step.stepId))
      .then(({ removalId }) => {
        undo.offer({
          text: looseDeletedOf(steps.length),
          fact: null,
          run: () => looseWrites.restore.mutateAsync(removalId),
        });
      })
      .catch(() => undefined);
  };

  const rowOf = (step: LooseStep): LooseRow => {
    const title = step.name === '' ? UNNAMED_LOOSE_STEP : step.name;

    return {
      key: step.stepId,
      title,
      meta: looseLengthOf(looseSameFileLengthOf(step)),
      bringBack:
        stepReturnOf(full.songs, [step]) === null
          ? null
          : {
              text: BRING_BACK,
              label: bringBackLabelOf(title),
              onPress: () => {
                bringBackSteps([step]);
              },
            },
      remove: {
        text: STEP_DELETE,
        label: deleteLabelOf(title),
        onPress: () => {
          removeSteps([step]);
        },
      },
    };
  };

  return {
    chips,
    selected,
    caption: selected === null ? null : looseCaptionOf(selected),
    select: (key) => {
      const chip = chips.find((candidate) => candidate.key === key) ?? null;
      const ids = chip === null ? NO_STEPS : chip.steps.map((step) => step.stepId);
      setListWanted(false);
      setSelectedIds(chip !== null && selected?.key === chip.key ? NO_STEPS : ids);
    },
    unselect,
    busy,
    bringBack: () => {
      if (selected !== null) {
        bringBackSteps(selected.steps);
        unselect();
      }
    },
    remove: () => {
      if (selected !== null) {
        removeSteps(selected.steps);
        unselect();
      }
    },
    listOpen: listWanted && selected !== null,
    openList: () => {
      setListWanted(true);
    },
    closeList: () => {
      setListWanted(false);
    },
    rows: selected === null ? [] : selected.steps.map(rowOf),
  };
};
