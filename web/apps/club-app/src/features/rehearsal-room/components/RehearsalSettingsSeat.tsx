import { KkRehearsalSettings } from '@furria/ui/KkRehearsalSettings';
import type { FC } from 'react';
import type { SettingsSeatRow } from '../hooks/use-settings-seats';

interface RehearsalSettingsSeatProps {
  row: SettingsSeatRow;
}

export const RehearsalSettingsSeat: FC<RehearsalSettingsSeatProps> = ({ row }) => {
  if (row.open === null) {
    return (
      <KkRehearsalSettings.Seat>
        <KkRehearsalSettings.SeatLabel
          number={row.number}
          name={row.name}
          meta={row.meta}
          tone={row.tone}
        />
      </KkRehearsalSettings.Seat>
    );
  }

  return (
    <KkRehearsalSettings.SeatButton
      number={row.number}
      name={row.name}
      meta={row.meta}
      tone={row.tone}
      icon="chevron"
      ariaLabel={row.openLabel}
      onSelect={row.open}
    />
  );
};
