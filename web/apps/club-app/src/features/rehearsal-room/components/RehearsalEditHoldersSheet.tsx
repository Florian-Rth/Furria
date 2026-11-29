import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkRehearsalSettings } from '@furria/ui/KkRehearsalSettings';
import type { FC } from 'react';
import { HOLDER } from '../edit-copy';
import { useSpotHolders } from '../hooks/use-spot-holders';
import { CLOSE_LABEL } from '../rehearsal-copy';
import { RehearsalEditHolderRow } from './RehearsalEditHolderRow';

export const RehearsalEditHoldersSheet: FC = () => {
  const holders = useSpotHolders();

  if (holders === null) {
    return null;
  }

  const rows = holders.rows.map((row) => <RehearsalEditHolderRow key={row.key} row={row} />);
  const free =
    holders.free === null ? null : (
      <KkRehearsalSettings.HeadAction
        label={holders.free.label}
        disabled={holders.free.disabled}
        onSelect={holders.free.select}
      />
    );

  return (
    <KkBottomDrawer
      open={holders.open}
      label={HOLDER}
      closeLabel={CLOSE_LABEL}
      onClose={holders.close}
    >
      <KkRehearsalEditor.Sheet>
        <KkRehearsalSettings.Head>
          <KkRehearsalSettings.Title title={holders.title} />
          {free}
        </KkRehearsalSettings.Head>
        <KkRehearsalSettings.Group label={holders.title}>{rows}</KkRehearsalSettings.Group>
      </KkRehearsalEditor.Sheet>
    </KkBottomDrawer>
  );
};
