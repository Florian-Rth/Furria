import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { CROP_LEAVE, EDITOR_TOOLS_LABEL, SONG_PREPARING } from '../edit-copy';

interface RehearsalEditWaitToolsProps {
  name: string;
  onLeave: () => void;
}

export const RehearsalEditWaitTools: FC<RehearsalEditWaitToolsProps> = ({ name, onLeave }) => (
  <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
    <KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Close label={CROP_LEAVE} onPress={onLeave} />
      <KkRehearsalEditor.Title text={name} number={null} />
      <KkRehearsalEditor.Fact text={SONG_PREPARING} />
    </KkRehearsalEditor.Caption>
  </KkRehearsalEditor.Tools>
);
