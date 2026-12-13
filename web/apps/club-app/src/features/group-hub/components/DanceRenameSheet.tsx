import { KkSheet } from '@furria/ui/KkSheet';
import { KkTextField } from '@furria/ui/KkTextField';
import type { KkSheetAction } from '@furria/ui/sheet-actions';
import type { ChangeEvent, FC } from 'react';
import { ACT_NAME_MAX_LENGTH } from '@/features/running-order/schemas';
import type { DanceRename } from '../hooks/use-dance-rename';
import {
  NAME_FIELD_LABEL,
  RENAME_SAVE_LABEL,
  RENAME_SHEET_ID,
  RENAME_SHEET_TITLE,
  SHEET_CLOSE,
} from '../hub-dances-copy';

interface DanceRenameSheetProps {
  flow: DanceRename;
}

export const DanceRenameSheet: FC<DanceRenameSheetProps> = ({ flow }) => {
  const save: KkSheetAction = {
    label: RENAME_SAVE_LABEL,
    onClick: flow.save,
    disabled: !flow.canSave,
    loading: flow.busy,
  };
  const changeName = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    flow.changeName(event.target.value);
  };

  return (
    <KkSheet id={RENAME_SHEET_ID} title={RENAME_SHEET_TITLE} closeLabel={SHEET_CLOSE}>
      <KkSheet.Body>
        <KkTextField
          name="danceName"
          label={NAME_FIELD_LABEL}
          maxLength={ACT_NAME_MAX_LENGTH}
          value={flow.draft}
          onChange={changeName}
          autoFocus
          required
        />
      </KkSheet.Body>
      <KkSheet.Actions primary={save} />
    </KkSheet>
  );
};
