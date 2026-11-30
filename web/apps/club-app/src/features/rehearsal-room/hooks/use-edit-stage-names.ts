import type { StageGridLine } from '@furria/studio/stage-grid';
import type { StudioDot } from '@furria/studio/studio-dots';
import { useBoxSize } from '@furria/studio/use-box-size';
import type { StageGestures } from '@furria/studio/use-stage-gestures';
import { useFormation } from '../formation-context';
import type { FormationName } from '../formation-view';
import { formationNamesOf } from '../formation-view';

export interface EditStageNames {
  names: readonly FormationName[];
  measureRef: (node: HTMLDivElement | null) => void;
}

export interface EditStageCanvas extends EditStageNames {
  gestures: StageGestures;
  grid: readonly StageGridLine[];
}

export const useEditStageNames = (dots: readonly StudioDot[]): EditStageNames => {
  const { firstNames } = useFormation();
  const box = useBoxSize();

  return { names: formationNamesOf(dots, firstNames, box.size), measureRef: box.ref };
};
