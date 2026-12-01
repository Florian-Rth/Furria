import type { FC } from 'react';
import { COPY_FROM_TITLE } from '../edit-copy';
import { useFormationCopy } from '../hooks/use-formation-copy';
import { RehearsalEditCopyRail } from './RehearsalEditCopyRail';
import { RehearsalEditPicker } from './RehearsalEditPicker';

export const RehearsalEditCopyPicker: FC = () => {
  const copy = useFormationCopy();

  return (
    <RehearsalEditPicker
      title={COPY_FROM_TITLE}
      scope={copy.scope}
      open={copy.open}
      onClose={copy.close}
    >
      <RehearsalEditCopyRail />
    </RehearsalEditPicker>
  );
};
