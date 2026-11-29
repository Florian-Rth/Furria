import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { HOLDER } from '../edit-copy';
import { useSpotHolders } from '../hooks/use-spot-holders';
import { CLOSE_LABEL } from '../rehearsal-copy';
import { RehearsalEditHolders } from './RehearsalEditHolders';

export const RehearsalEditHoldersSheet: FC = () => {
  const holders = useSpotHolders();

  if (holders === null) {
    return null;
  }

  return (
    <KkBottomDrawer
      open={holders.open}
      label={HOLDER}
      closeLabel={CLOSE_LABEL}
      onClose={holders.close}
    >
      <KkRehearsalEditor.Sheet>
        <RehearsalEditHolders holders={holders} />
      </KkRehearsalEditor.Sheet>
    </KkBottomDrawer>
  );
};
