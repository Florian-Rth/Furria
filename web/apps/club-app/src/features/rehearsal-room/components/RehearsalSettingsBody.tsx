import { KkRehearsalSettings } from '@furria/ui/KkRehearsalSettings';
import type { FC } from 'react';
import type { SettingsSeats } from '../hooks/use-settings-seats';
import { NAME_LABEL, SETTINGS_LABEL } from '../settings-copy';
import { RehearsalSettingsSeats } from './RehearsalSettingsSeats';

interface RehearsalSettingsBodyProps {
  name: string;
  seats: SettingsSeats | null;
}

export const RehearsalSettingsBody: FC<RehearsalSettingsBodyProps> = ({ name, seats }) => {
  const seatsBlock = seats === null ? null : <RehearsalSettingsSeats seats={seats} />;

  return (
    <KkRehearsalSettings label={SETTINGS_LABEL}>
      <KkRehearsalSettings.Group>
        <KkRehearsalSettings.Field label={NAME_LABEL} value={name} />
      </KkRehearsalSettings.Group>
      {seatsBlock}
    </KkRehearsalSettings>
  );
};
