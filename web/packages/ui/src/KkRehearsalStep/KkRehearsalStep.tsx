import { KkRehearsalLayer } from '../internal/KkRehearsalLayer';
import { KkRehearsalSwap } from '../internal/KkRehearsalSwap';
import { KkRehearsalStepPicture } from './internal/layout/KkRehearsalStepPicture';
import { KkRehearsalStepRoot } from './internal/layout/KkRehearsalStepRoot';
import { KkRehearsalStepHead } from './internal/ui/KkRehearsalStepHead';
import { KkRehearsalStepYou } from './internal/ui/KkRehearsalStepYou';

export type { RehearsalLayerPlace as KkRehearsalStepPlace } from '../internal/rehearsal-picture';
export type { StepYouState as KkRehearsalStepYouState } from './internal/ui/KkRehearsalStepYou';

export const KkRehearsalStep = Object.assign(KkRehearsalStepRoot, {
  Head: KkRehearsalStepHead,
  Picture: KkRehearsalStepPicture,
  Layer: KkRehearsalLayer,
  Swap: KkRehearsalSwap,
  You: KkRehearsalStepYou,
});
