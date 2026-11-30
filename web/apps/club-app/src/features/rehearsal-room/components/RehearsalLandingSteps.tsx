import { KkRehearsalLanding } from '@furria/ui/KkRehearsalLanding';
import type { FC } from 'react';
import type { LandingStepsView } from '../landing-view';
import { STEPS_TITLE } from '../rehearsal-copy';
import { linkPropsOf } from '../rehearsal-link-props';

interface RehearsalLandingStepsProps {
  steps: LandingStepsView;
}

export const RehearsalLandingSteps: FC<RehearsalLandingStepsProps> = ({ steps }) => {
  if (steps.kind === 'none') {
    return <KkRehearsalLanding.StepsBlank title={STEPS_TITLE} fact={steps.fact} />;
  }

  const link = linkPropsOf(steps.link);

  return <KkRehearsalLanding.StepsLink title={STEPS_TITLE} fact={steps.fact} link={link} />;
};
