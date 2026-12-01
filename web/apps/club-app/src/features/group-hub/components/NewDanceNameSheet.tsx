import { KkMeta } from '@furria/ui/KkMeta';
import { KkSheet } from '@furria/ui/KkSheet';
import { KkTextField } from '@furria/ui/KkTextField';
import type { KkSheetAction } from '@furria/ui/sheet-actions';
import type { ChangeEvent, FC } from 'react';
import { ACT_NAME_MAX_LENGTH } from '@/features/running-order/schemas';
import type { NewDanceFlow } from '../hooks/use-new-dance';
import {
  NAME_FIELD_LABEL,
  NAME_NEXT_LABEL,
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
  const next: KkSheetAction = {
    label: NAME_NEXT_LABEL,
    onClick: flow.proceed,
    disabled: !flow.canContinue,
  };
  const lead = toNameSheetLead(groupName, sessionYear);
  const rename = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    flow.rename(event.target.value);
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
          onChange={rename}
          autoFocus
          required
        />
      </KkSheet.Body>
      <KkSheet.Actions primary={next} />
    </KkSheet>
  );
};
