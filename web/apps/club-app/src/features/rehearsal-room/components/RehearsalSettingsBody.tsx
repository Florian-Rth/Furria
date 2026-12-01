import { KkRehearsalSettings } from '@furria/ui/KkRehearsalSettings';
import type { FC } from 'react';
import { ARCHIVE_LABEL, ARCHIVED_NOTE, RESTORE_LABEL } from '@/features/acts/acts-copy';
import type { SettingsArchive } from '../hooks/use-rehearsal-settings';
import type { SettingsName } from '../hooks/use-settings-name';
import type { SettingsSeats } from '../hooks/use-settings-seats';
import { NAME_LABEL, SETTINGS_LABEL } from '../settings-copy';
import { RehearsalSettingsSeats } from './RehearsalSettingsSeats';

const ARCHIVE_SPACE = { pt: 3 };

interface RehearsalSettingsBodyProps {
  name: string;
  rename: SettingsName | null;
  seats: SettingsSeats | null;
  archive: SettingsArchive | null;
}

export const RehearsalSettingsBody: FC<RehearsalSettingsBodyProps> = ({
  name,
  rename,
  seats,
  archive,
}) => {
  const nameField =
    rename === null ? (
      <KkRehearsalSettings.Field label={NAME_LABEL} value={name} />
    ) : (
      <KkRehearsalSettings.FieldButton label={NAME_LABEL} value={name} onOpen={rename.start} />
    );
  const seatsBlock = seats === null ? null : <RehearsalSettingsSeats seats={seats} />;
  const restore =
    archive?.archived === true ? (
      <KkRehearsalSettings.Restore
        note={ARCHIVED_NOTE}
        label={RESTORE_LABEL}
        busy={archive.busy}
        onRestore={archive.toggle}
        sx={ARCHIVE_SPACE}
      />
    ) : null;
  const archiveButton =
    archive?.archived === false ? (
      <KkRehearsalSettings.Archive
        label={ARCHIVE_LABEL}
        busy={archive.busy}
        onArchive={archive.toggle}
        sx={ARCHIVE_SPACE}
      />
    ) : null;

  return (
    <KkRehearsalSettings label={SETTINGS_LABEL}>
      <KkRehearsalSettings.Group>{nameField}</KkRehearsalSettings.Group>
      {seatsBlock}
      {archiveButton}
      {restore}
    </KkRehearsalSettings>
  );
};
