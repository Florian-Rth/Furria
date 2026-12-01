import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkTextField } from '@furria/ui/KkTextField';
import type { ChangeEvent, FC } from 'react';
import { NAME_CANCEL, NAME_LABEL, NAME_SAVE } from '../edit-copy';
import { NAME_MAX_LENGTH } from '../edit-view';
import type { Naming } from '../hooks/use-naming';

interface RehearsalEditNameFieldProps {
  flow: Naming;
}

export const RehearsalEditNameField: FC<RehearsalEditNameFieldProps> = ({ flow }) => {
  const rename = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    flow.rename(event.target.value);
  };
  const saveLocked = !flow.canSave;

  return (
    <KkRehearsalEditor.Section label={flow.title}>
      <KkRehearsalEditor.Heading text={flow.title} />
      <KkTextField
        name="name"
        label={NAME_LABEL}
        maxLength={NAME_MAX_LENGTH}
        value={flow.draft}
        onChange={rename}
        autoFocus
      />
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile icon="close" text={NAME_CANCEL} onPress={flow.cancel} />
        <KkRehearsalEditor.Tile
          icon="check"
          text={NAME_SAVE}
          emphasis="main"
          disabled={saveLocked}
          onPress={flow.save}
        />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Section>
  );
};
