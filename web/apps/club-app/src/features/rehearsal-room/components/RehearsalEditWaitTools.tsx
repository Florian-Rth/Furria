import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { CANCEL, CROP_LEAVE, EDITOR_TOOLS_LABEL, SONG_PREPARING } from '../edit-copy';

interface RehearsalEditWaitToolsProps {
  name: string;
  onLeave: () => void;
}

export const RehearsalEditWaitTools: FC<RehearsalEditWaitToolsProps> = ({ name, onLeave }) => (
  <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
    <KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Title text={name} number={null} />
      <KkRehearsalEditor.Fact text={SONG_PREPARING} />
      <KkRehearsalEditor.Leave text={CANCEL} label={CROP_LEAVE} kind="cancel" onPress={onLeave} />
    </KkRehearsalEditor.Caption>
  </KkRehearsalEditor.Tools>
);
