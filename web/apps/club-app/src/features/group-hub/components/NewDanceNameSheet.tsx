import { KkMeta } from '@furria/ui/KkMeta';
import { KkSheet } from '@furria/ui/KkSheet';
import { KkTextField } from '@furria/ui/KkTextField';
import type { KkSheetAction } from '@furria/ui/sheet-actions';
import type { ChangeEvent, FC } from 'react';
import { ACT_NAME_MAX_LENGTH } from '@/features/running-order/schemas';
import type { NewDanceFlow } from '../hooks/use-new-dance';
import {
  NAME_CREATE_LABEL,
  NAME_FIELD_LABEL,
  NAME_PLACEHOLDER,
  NAME_SHEET_ID,
  NAME_SHEET_TITLE,
  SHEET_CLOSE,
  toNameSheetLead,
} from '../hub-dances-copy';

interface NewDanceNameSheetProps {
  flow: NewDanceFlow;
  groupName: string;
  sessionYear: number;
}

export const NewDanceNameSheet: FC<NewDanceNameSheetProps> = ({ flow, groupName, sessionYear }) => {
  const create: KkSheetAction = {
    label: NAME_CREATE_LABEL,
    onClick: flow.create,
    disabled: !flow.canCreate,
    loading: flow.isCreating,
  };
  const lead = toNameSheetLead(groupName, sessionYear);
  const changeName = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    flow.changeName(event.target.value);
  };

  return (
    <KkSheet id={NAME_SHEET_ID} title={NAME_SHEET_TITLE} closeLabel={SHEET_CLOSE}>
      <KkSheet.Body>
        <KkMeta>{lead}</KkMeta>
        <KkTextField
          name="danceName"
          label={NAME_FIELD_LABEL}
          placeholder={NAME_PLACEHOLDER}
          maxLength={ACT_NAME_MAX_LENGTH}
          value={flow.name}
          onChange={changeName}
          autoFocus
          required
        />
      </KkSheet.Body>
      <KkSheet.Actions primary={create} />
    </KkSheet>
  );
};
