import { KkChip } from '@furria/ui/KkChip';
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
  const spot =
    view.spot === null ? null : (
      <KkChip tone="gold" size="small">
        {view.spot}
      </KkChip>
    );
  const stage =
    view.stage === null ? null : (
      <RehearsalLandingStage view={view.stage} practiseFrom={practiseFrom} />
    );
  const go = view.go === null ? null : <RehearsalLandingGo go={view.go} />;
  const tiles =
    view.tiles.length === 0 ? null : (
      <KkRehearsalLanding.Tiles>
        {view.tiles.map((tile) => (
          <RehearsalLandingTile key={tile.key} tile={tile} />
        ))}
      </KkRehearsalLanding.Tiles>
    );
  const steps = view.steps === null ? null : <RehearsalLandingSteps steps={view.steps} />;

  return (
    <KkRehearsalLanding label={LANDING_LABEL}>
      <KkRehearsalLanding.Meta text={view.meta}>{spot}</KkRehearsalLanding.Meta>
      {stage}
      {go}
      {tiles}
      {steps}
    </KkRehearsalLanding>
  );
};
