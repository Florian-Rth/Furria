import { KkRehearsalStepsGroup } from './internal/layout/KkRehearsalStepsGroup';
import { KkRehearsalStepsRoot } from './internal/layout/KkRehearsalStepsRoot';
import { KkRehearsalStepsEmpty } from './internal/ui/KkRehearsalStepsEmpty';
import { KkRehearsalStepsGap } from './internal/ui/KkRehearsalStepsGap';
import { KkRehearsalStepsPart } from './internal/ui/KkRehearsalStepsPart';
import { KkRehearsalStepsRow } from './internal/ui/KkRehearsalStepsRow';

export type { RehearsalRouteLink as KkRehearsalStepsLink } from '../internal/rehearsal-link';
export type { StepsRowState as KkRehearsalStepsRowState } from './internal/ui/KkRehearsalStepsRow';

export const KkRehearsalSteps = Object.assign(KkRehearsalStepsRoot, {
  Part: KkRehearsalStepsPart,
  Group: KkRehearsalStepsGroup,
  Row: KkRehearsalStepsRow,
  Gap: KkRehearsalStepsGap,
  Empty: KkRehearsalStepsEmpty,
});
