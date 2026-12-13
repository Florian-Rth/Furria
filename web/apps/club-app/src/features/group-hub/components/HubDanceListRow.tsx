import { KkHubRow } from '@furria/ui/KkHubRow';
import { KkIconButton } from '@furria/ui/KkIconButton';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { HubDanceTools } from '../hooks/use-hub-dance-tools';
import {
  DANCE_ARCHIVED_HINT,
  toArchiveAriaLabel,
  toDanceListFact,
  toRenameAriaLabel,
  toRestoreAriaLabel,
} from '../hub-dances-copy';
import type { GroupDance } from '../schemas';

interface HubDanceListRowProps {
  dance: GroupDance;
  tools: HubDanceTools;
}

export const HubDanceListRow: FC<HubDanceListRowProps> = ({ dance, tools }) => {
  const busy = tools.archivingActId === dance.actId;
  const startRename = (): void => {
    tools.rename.start(dance);
  };
  const toggleArchived = (): void => {
    tools.toggleArchived(dance);
  };
  const renameButton = dance.archived ? null : (
    <KkIconButton label={toRenameAriaLabel(dance.name)} icon="edit" onClick={startRename} />
  );
  const archiveLabel = dance.archived
    ? toRestoreAriaLabel(dance.name)
    : toArchiveAriaLabel(dance.name);
  const archiveIcon = dance.archived ? 'undo' : 'archive';
  const hint = dance.archived ? DANCE_ARCHIVED_HINT : undefined;
  const action = (
    <Stack direction="row" sx={{ gap: 0.5 }}>
      {renameButton}
      <KkIconButton
        label={archiveLabel}
        icon={archiveIcon}
        disabled={busy}
        onClick={toggleArchived}
      />
    </Stack>
  );

  return (
    <KkHubRow
      label={dance.name}
      icon="music"
      meta={toDanceListFact(dance)}
      hint={hint}
      dimWhenInert={false}
      action={action}
    />
  );
};
