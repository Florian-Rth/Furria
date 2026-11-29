import { stepNumberOf } from '@furria/studio/step-names';
import { useEditor } from '../edit-context';
import { STEPS_SWAPPED, SWAP_PICK, swappedStepsOf, swapSideOf, swapTitleOf } from '../edit-copy';

export interface StepSwapView {
  title: string;
  fact: string | null;
  swap: (() => void) | null;
  cancel: () => void;
}

interface SwapSide {
  stepId: number;
  number: number;
  text: string;
}

export const useStepSwap = (stepId: number, onLeave: () => void): StepSwapView | null => {
  const { playback, practice, edits } = useEditor();
  const { steps } = playback;
  const sideOf = (sideStepId: number | undefined): SwapSide | null => {
    const step = steps.find((candidate) => candidate.stepId === sideStepId);
    if (step === undefined) {
      return null;
    }

    const number = stepNumberOf(steps, step.stepId);

    return { stepId: step.stepId, number, text: swapSideOf(number, step.name) };
  };
  const picked = sideOf(stepId);
  const underLine = practice.step?.stepId;
  const other = underLine === stepId ? null : sideOf(underLine);

  if (picked === null) {
    return null;
  }

  return {
    title: swapTitleOf(picked.text, other?.text ?? null),
    fact: other === null ? SWAP_PICK : null,
    swap:
      other === null
        ? null
        : () => {
            edits.change(
              { kind: 'stepSwap', stepId, otherStepId: other.stepId },
              STEPS_SWAPPED,
              swappedStepsOf(picked.number, other.number),
            );
            onLeave();
          },
    cancel: onLeave,
  };
};
