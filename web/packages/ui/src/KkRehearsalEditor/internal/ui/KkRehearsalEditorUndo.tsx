import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { tapArea } from '../../../internal/tap-area';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';
import { editorChip } from '../editor-paint';

interface KkRehearsalEditorUndoProps {
  label: string;
  actionText: string;
  actionIcon: KkIconName;
  busy: boolean;
  onUndo: () => void;
}

export const KkRehearsalEditorUndo: FC<KkRehearsalEditorUndoProps> = ({
  label,
  actionText,
  actionIcon,
  busy,
  onUndo,
}) => (
  <ButtonBase
    aria-label={label}
    title={label}
    disabled={busy}
    onClick={onUndo}
    sx={[
      editorChip,
      tapArea(),
      (theme) => ({ height: '1.75rem', gap: 0.5, paddingInline: theme.spacing(1) }),
    ]}
  >
    <KkIcon name={actionIcon} size="small" />
    {actionText}
  </ButtonBase>
);
