import { KkSheet } from '@furria/ui/KkSheet';
import { KkTextField } from '@furria/ui/KkTextField';
import type { KkSheetAction } from '@furria/ui/sheet-actions';
import type { ChangeEvent, FC } from 'react';
import { STEP_NAME, STEP_NAME_SAVE, STEP_NAME_SHEET_ID, STEP_NAME_TITLE } from '../edit-copy';
import { STEP_NAME_MAX_LENGTH } from '../edit-view';
import type { StepName } from '../hooks/use-step-name';
import { CLOSE_LABEL } from '../rehearsal-copy';

interface RehearsalEditStepNameSheetProps {
  flow: StepName;
}

export const RehearsalEditStepNameSheet: FC<RehearsalEditStepNameSheetProps> = ({ flow }) => {
  const save: KkSheetAction = {
    label: STEP_NAME_SAVE,
    onClick: flow.save,
    disabled: !flow.canSave,
  };
  const rename = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    flow.rename(event.target.value);
  };

  return (
    <KkSheet id={STEP_NAME_SHEET_ID} title={STEP_NAME_TITLE} closeLabel={CLOSE_LABEL}>
      <KkSheet.Body>
        <KkTextField
          name="stepName"
          label={STEP_NAME}
          maxLength={STEP_NAME_MAX_LENGTH}
          value={flow.draft}
          onChange={rename}
          autoFocus
        />
      </KkSheet.Body>
      <KkSheet.Actions primary={save} />
    </KkSheet>
  );
};
