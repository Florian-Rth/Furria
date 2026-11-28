import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { ActLoadGate } from '@/features/acts/components/ActLoadGate';
import type { ActScreenSearch } from '@/features/acts/schemas';
import { toScreenHelp } from '@/features/help/screen-help';
import { useRehearsalSteps } from '../hooks/use-rehearsal-steps';
import { STEPS_TITLE } from '../rehearsal-copy';
import { RehearsalStepsBody } from './RehearsalStepsBody';
import { RehearsalStepsHelp } from './RehearsalStepsHelp';

interface RehearsalStepsPageProps {
  actId: string;
  search: ActScreenSearch;
}

export const RehearsalStepsPage: FC<RehearsalStepsPageProps> = ({ actId, search }) => {
  const steps = useRehearsalSteps(actId, search);
  const help = toScreenHelp(<RehearsalStepsHelp editable={steps.editable} />);

  return (
    <ActLoadGate load={steps.load} title={STEPS_TITLE} origin={steps.origin}>
      <KkScreen
        kind="detail"
        title={STEPS_TITLE}
        origin={steps.origin}
        actions={steps.actions}
        help={help}
      >
        <RehearsalStepsBody steps={steps} />
      </KkScreen>
    </ActLoadGate>
  );
};
