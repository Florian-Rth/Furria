import { KkFormSection } from '@furria/ui/KkFormSection';
import { KkTextField } from '@furria/ui/KkTextField';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { WriteScreen } from '@/features/write/WriteScreen';
import {
  ADD_LABEL,
  CREATE_TITLE,
  EDIT_TITLE,
  KIND_SECTION_TITLE,
  MIRRORED_NAME_NOTE,
  NAME_LABEL,
  SAVE_LABEL,
} from '../act-kinds-copy';
import { isFromGroupKind } from '../act-kinds-list';
import { ACT_KINDS_ORIGIN } from '../act-kinds-paths';
import { useActKindEditor } from '../hooks/use-act-kind-editor';
import type { ActKind } from '../schemas';
import { ActKindArchiveDanger } from './ActKindArchiveDanger';
import { ActKindEditorHelp } from './ActKindEditorHelp';
import { ActKindSpreadField } from './ActKindSpreadField';

const HELP = toScreenHelp(<ActKindEditorHelp />);

interface ActKindEditorProps {
  kind: ActKind | null;
}

export const ActKindEditor: FC<ActKindEditorProps> = ({ kind }) => {
  const control = useActKindEditor(kind);
  const nameField = control.form.register('name');
  const nameError = control.form.formState.errors.name?.message;
  const nameNote = control.isNameLocked ? MIRRORED_NAME_NOTE : nameError;
  const rejection = control.rejection ?? undefined;
  const title = kind === null ? CREATE_TITLE : EDIT_TITLE;
  const actionLabel = kind === null ? ADD_LABEL : SAVE_LABEL;
  const danger =
    kind === null || isFromGroupKind(kind) ? null : <ActKindArchiveDanger kind={kind} />;

  return (
    <WriteScreen
      origin={ACT_KINDS_ORIGIN}
      title={title}
      rejection={rejection}
      isDirty={control.isDirty}
      help={HELP}
      action={{
        primary: {
          label: actionLabel,
          onSelect: control.submit,
          loading: control.isSaving,
          disabled: !control.canSubmit,
        },
      }}
    >
      <KkFormSection title={KIND_SECTION_TITLE}>
        <KkTextField
          name={nameField.name}
          label={NAME_LABEL}
          required
          readOnly={control.isNameLocked}
          error={nameError !== undefined}
          helperText={nameNote}
          onChange={nameField.onChange}
          onBlur={nameField.onBlur}
          inputRef={nameField.ref}
        />
      </KkFormSection>
      <ActKindSpreadField value={control.spread} onChange={control.chooseSpread} />
      {danger}
    </WriteScreen>
  );
};
