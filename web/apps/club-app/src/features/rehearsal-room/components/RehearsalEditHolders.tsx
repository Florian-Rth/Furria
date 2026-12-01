import { KkRehearsalSettings } from '@furria/ui/KkRehearsalSettings';
import type { FC } from 'react';
import type { SpotHoldersSheet } from '../hooks/use-spot-holders';
import { RehearsalEditHolderRow } from './RehearsalEditHolderRow';

interface RehearsalEditHoldersProps {
  holders: SpotHoldersSheet;
}

export const RehearsalEditHolders: FC<RehearsalEditHoldersProps> = ({ holders }) => {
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
    <>
      <KkRehearsalSettings.Head>
        <KkRehearsalSettings.Title title={holders.title} />
        {free}
      </KkRehearsalSettings.Head>
      <KkRehearsalSettings.Group label={holders.title}>{rows}</KkRehearsalSettings.Group>
    </>
  );
};
