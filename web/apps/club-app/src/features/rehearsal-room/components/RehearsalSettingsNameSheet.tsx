import { KkSheet } from '@furria/ui/KkSheet';
import { KkTextField } from '@furria/ui/KkTextField';
import type { KkSheetAction } from '@furria/ui/sheet-actions';
import type { ChangeEvent, FC } from 'react';
import { SHEET_CLOSE } from '@/features/group-hub/hub-dances-copy';
import { ACT_NAME_MAX_LENGTH } from '@/features/running-order/schemas';
import type { SettingsName } from '../hooks/use-settings-name';
import { NAME_LABEL, NAME_SAVE, NAME_SHEET_ID, NAME_SHEET_TITLE } from '../settings-copy';

interface RehearsalSettingsNameSheetProps {
  flow: SettingsName;
}

export const RehearsalSettingsNameSheet: FC<RehearsalSettingsNameSheetProps> = ({ flow }) => {
  const save: KkSheetAction = {
    label: NAME_SAVE,
    onClick: flow.save,
    disabled: !flow.canSave,
    loading: flow.busy,
  };
  const rename = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    flow.rename(event.target.value);
  };

  return (
    <KkSheet id={NAME_SHEET_ID} title={NAME_SHEET_TITLE} closeLabel={SHEET_CLOSE}>
      <KkSheet.Body>
        <KkTextField
          name="danceName"
          label={NAME_LABEL}
          maxLength={ACT_NAME_MAX_LENGTH}
          value={flow.draft}
          onChange={rename}
          autoFocus
          required
        />
      </KkSheet.Body>
      <KkSheet.Actions primary={save} />
    </KkSheet>
  );
};
