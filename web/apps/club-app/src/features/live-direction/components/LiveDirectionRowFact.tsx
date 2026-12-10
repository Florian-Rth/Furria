import { KkSeverityGlyph } from '@furria/ui/KkSeverityGlyph';
import type { FC } from 'react';
import { PlannerLineFact } from '@/features/running-order/components/PlannerLineFact';
import { FINDING_LABELS, NEXT_FACT, ON_STAGE_FACT } from '../live-direction-copy';
import type { LiveRowView } from '../live-direction-view';
import type { LiveLineState } from '../schemas';

const STATE_FACTS: Record<LiveLineState, string | null> = {
  done: null,
  onStage: ON_STAGE_FACT,
  next: NEXT_FACT,
  coming: null,
};

interface LiveDirectionRowFactProps {
  row: LiveRowView;
}

export const LiveDirectionRowFact: FC<LiveDirectionRowFactProps> = ({ row }) => {
  const { act } = row.line;
  const stateFact = STATE_FACTS[row.state];
  const statePart = stateFact === null ? null : <span>{stateFact}</span>;
  const severity =
    row.severity === null ? null : (
      <span>
        <KkSeverityGlyph state={row.severity} />
        {FINDING_LABELS[row.severity]}
      </span>
    );

  return (
    <>
      {statePart}
      {severity}
      <PlannerLineFact act={act} cast={act.cast} />
    </>
  );
};
