import { RehearsalFormation } from '@furria/studio/RehearsalFormation';
import type { StudioStage } from '@furria/studio/studio-schemas';
import { KkRehearsalSteps } from '@furria/ui/KkRehearsalSteps';
import type { FC } from 'react';
import { LATEST_TAG } from '../rehearsal-copy';
import { linkPropsOf } from '../rehearsal-link-props';
import type { StepRowView } from '../steps-view';

interface RehearsalStepRowProps {
  row: StepRowView;
  stage: StudioStage;
  latest: boolean;
}

export const RehearsalStepRow: FC<RehearsalStepRowProps> = ({ row, stage, latest }) => {
  const figure = (
    <RehearsalFormation stage={stage} dots={row.step.dots} way={row.step.ownWay} density="thumb" />
  );
  const state = latest ? 'latest' : 'rest';
  const link = linkPropsOf(row.link);

  return (
    <KkRehearsalSteps.Row
      number={row.step.number}
      title={row.title}
      meta={row.meta}
      mark={row.mark}
      figure={figure}
      state={state}
      latestLabel={LATEST_TAG}
      link={link}
    />
  );
};
