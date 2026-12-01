import { KkRehearsalLanding } from '@furria/ui/KkRehearsalLanding';
import type { FC } from 'react';
import type { LandingView } from '../landing-view';
import { LANDING_LABEL } from '../rehearsal-copy';
import { RehearsalLandingGo } from './RehearsalLandingGo';
import { RehearsalLandingStage } from './RehearsalLandingStage';
import { RehearsalLandingSteps } from './RehearsalLandingSteps';
import { RehearsalLandingTile } from './RehearsalLandingTile';

interface RehearsalLandingBodyProps {
  view: LandingView;
  practiseFrom: ((stepId: number) => void) | null;
}

export const RehearsalLandingBody: FC<RehearsalLandingBodyProps> = ({ view, practiseFrom }) => {
  const tiles = view.tiles.map((tile) => <RehearsalLandingTile key={tile.key} tile={tile} />);

  return (
    <KkRehearsalLanding label={LANDING_LABEL}>
      <RehearsalLandingStage view={view.stage} practiseFrom={practiseFrom} />
      <KkRehearsalLanding.Side>
        <RehearsalLandingGo go={view.go} />
        <KkRehearsalLanding.Tiles>{tiles}</KkRehearsalLanding.Tiles>
        <RehearsalLandingSteps steps={view.steps} />
      </KkRehearsalLanding.Side>
    </KkRehearsalLanding>
  );
};
