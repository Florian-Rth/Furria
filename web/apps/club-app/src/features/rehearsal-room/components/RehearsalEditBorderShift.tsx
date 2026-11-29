import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { shiftLabelOf, shiftTextOf } from '../edit-copy';
import type { BorderShift } from '../hooks/use-step-tools';

interface RehearsalEditBorderShiftProps {
  shift: BorderShift;
}

export const RehearsalEditBorderShift: FC<RehearsalEditBorderShiftProps> = ({ shift }) => (
  <KkRehearsalEditor.Shift
    text={shiftTextOf(shift.border)}
    label={shiftLabelOf(shift.border)}
    earlier={shift.earlier}
    later={shift.later}
  />
);
