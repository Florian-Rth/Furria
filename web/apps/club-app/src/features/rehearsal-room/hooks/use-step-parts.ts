import type { TimedStudioStep } from '@furria/studio/music-timeline';
import type { StudioPart } from '@furria/studio/studio-schemas';
import { useEditor } from '../edit-context';
import { PART_DISSOLVED, partEndedOf, partFactOf } from '../edit-copy';
import { lineStepsOf, stepPartsOf } from '../edit-view';
import type { NamingTarget } from './use-naming';

export interface PartEnd {
  name: string;
  onSelect: () => void;
}

export interface HeldPart {
  name: string;
  rename: () => void;
  dissolve: () => void;
}

export interface PartMenu {
  start: (() => void) | null;
  end: PartEnd | null;
  held: HeldPart | null;
}

const partNamingOf = (part: StudioPart): NamingTarget => ({
  kind: 'part',
  partId: part.partId,
  name: part.name,
  firstStepId: part.firstStepId,
  lastStepId: part.lastStepId,
});

export const useStepParts = (
  step: TimedStudioStep,
  number: number,
  startNaming: (target: NamingTarget) => void,
  closeMenu: () => void,
): PartMenu => {
  const { studio, playback, edits } = useEditor();
  const { holding, startable, ending } = stepPartsOf(
    studio.parts,
    lineStepsOf(playback.steps),
    step.stepId,
  );

  return {
    start: startable
      ? () => {
          closeMenu();
          startNaming({ kind: 'newPart', stepId: step.stepId, number });
        }
      : null,
    end:
      ending === null
        ? null
        : {
            name: ending.name,
            onSelect: () => {
              closeMenu();
              edits.change(
                { kind: 'partEnd', stepId: step.stepId },
                partEndedOf(number),
                partFactOf(ending.name),
              );
            },
          },
    held:
      holding === null
        ? null
        : {
            name: holding.name,
            rename: () => {
              closeMenu();
              startNaming(partNamingOf(holding));
            },
            dissolve: () => {
              closeMenu();
              edits.change(
                { kind: 'partRemove', partId: holding.partId },
                PART_DISSOLVED,
                partFactOf(holding.name),
              );
            },
          },
  };
};
