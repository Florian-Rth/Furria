import { KkRehearsalSettings } from '@furria/ui/KkRehearsalSettings';
import type { FC } from 'react';
import type { SettingsSeatRow } from '../hooks/use-settings-seats';

interface RehearsalSettingsSeatProps {
  row: SettingsSeatRow;
}

export const RehearsalSettingsSeat: FC<RehearsalSettingsSeatProps> = ({ row }) => {
  const mark = row.picked ? <KkRehearsalSettings.SeatMark /> : null;
  const edit =
    row.edit === null ? null : (
      <KkRehearsalSettings.Edit
        on={row.edit.on}
        label={row.edit.label}
        disabled={row.edit.disabled}
        onToggle={row.edit.toggle}
      />
    );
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
      {mark}
      <KkRehearsalSettings.SeatLabel
        number={row.number}
        name={row.name}
        meta={row.meta}
        tone={row.tone}
      />
      {edit}
      {swap}
    </KkRehearsalSettings.Seat>
  );
};
