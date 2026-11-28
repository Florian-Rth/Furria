import { KkRehearsalLanding } from '@furria/ui/KkRehearsalLanding';
import type { FC } from 'react';
import type { LandingGoView } from '../landing-view';
import { linkPropsOf } from '../rehearsal-link-props';

interface RehearsalLandingGoProps {
  go: LandingGoView;
}

export const RehearsalLandingGo: FC<RehearsalLandingGoProps> = ({ go }) => {
  if (go.kind === 'off') {
    return <KkRehearsalLanding.GoOff label={go.label} hint={go.hint} />;
  }

  const link = linkPropsOf(go.link);

  return <KkRehearsalLanding.Go icon={go.icon} label={go.label} hint={go.hint} link={link} />;
};
