import { KkSeverityGlyph } from '@furria/ui/KkSeverityGlyph';
import type { FC } from 'react';
import { PlannerLineFact } from '@/features/running-order/components/PlannerLineFact';
import { FINDING_LABELS } from '../live-direction-copy';
import type { LiveRowView } from '../live-direction-view';

interface LiveDirectionRowFactProps {
  row: LiveRowView;
}

export const LiveDirectionRowFact: FC<LiveDirectionRowFactProps> = ({ row }) => {
  const { act } = row.line;
  const severity =
    row.severity === null ? null : (
      <span>
        <KkSeverityGlyph state={row.severity} />
        {FINDING_LABELS[row.severity]}
      </span>
    );

  return (
    <>
      {severity}
      <PlannerLineFact act={act} cast={act.cast} />
    </>
  );
};
