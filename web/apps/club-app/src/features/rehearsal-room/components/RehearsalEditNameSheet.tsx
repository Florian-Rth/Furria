import { KkSheet } from '@furria/ui/KkSheet';
import { KkTextField } from '@furria/ui/KkTextField';
import type { KkSheetAction } from '@furria/ui/sheet-actions';
import type { ChangeEvent, FC } from 'react';
import { NAME_LABEL, NAME_SAVE, NAME_SHEET_ID } from '../edit-copy';
import { NAME_MAX_LENGTH } from '../edit-view';
import type { Naming } from '../hooks/use-naming';
import { CLOSE_LABEL } from '../rehearsal-copy';

interface RehearsalEditNameSheetProps {
  flow: Naming;
}

export const RehearsalEditNameSheet: FC<RehearsalEditNameSheetProps> = ({ flow }) => {
  const save: KkSheetAction = {
    label: NAME_SAVE,
    onClick: flow.save,
    disabled: !flow.canSave,
  };
  const rename = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    flow.rename(event.target.value);
  };

  return (
    <KkSheet id={NAME_SHEET_ID} title={flow.title} closeLabel={CLOSE_LABEL}>
      <KkSheet.Body>
        <KkTextField
          name="name"
          label={NAME_LABEL}
          maxLength={NAME_MAX_LENGTH}
          value={flow.draft}
          onChange={rename}
          autoFocus
        />
      </KkSheet.Body>
      <KkSheet.Actions primary={save} />
    </KkSheet>
  );
};
