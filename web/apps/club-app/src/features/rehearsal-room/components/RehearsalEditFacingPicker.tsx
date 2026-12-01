import type { FC } from 'react';
import { FACING } from '../edit-copy';
import { useFormationFacing } from '../hooks/use-formation-facing';
import { RehearsalEditCompass } from './RehearsalEditCompass';
import { RehearsalEditPicker } from './RehearsalEditPicker';

export const RehearsalEditFacingPicker: FC = () => {
  const facing = useFormationFacing();

  return (
    <RehearsalEditPicker
      title={FACING}
      scope={facing.scope}
      open={facing.open}
      onClose={facing.close}
    >
      <RehearsalEditCompass />
    </RehearsalEditPicker>
  );
};
