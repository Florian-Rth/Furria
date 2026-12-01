import { KkRehearsalSettings } from '@furria/ui/KkRehearsalSettings';
import type { FC } from 'react';
import type { HolderRow } from '../hooks/use-spot-holders';

interface RehearsalEditHolderRowProps {
  row: HolderRow;
}

export const RehearsalEditHolderRow: FC<RehearsalEditHolderRowProps> = ({ row }) => {
  const swap =
    row.swap === null ? null : (
      <KkRehearsalSettings.Swap
        label={row.swap.label}
        ariaLabel={row.swap.ariaLabel}
        disabled={row.swap.disabled}
        onSwap={row.swap.swap}
      />
    );

  return (
    <KkRehearsalSettings.Seat>
      <KkRehearsalSettings.SeatLabel
        number={row.number}
        name={row.name}
        meta={row.meta}
        tone={row.tone}
      />
      {swap}
    </KkRehearsalSettings.Seat>
  );
};
