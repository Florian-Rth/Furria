import { clockOf } from '@furria/studio/timeline-step-copy';
import type { KkRehearsalEditorEmphasis } from '@furria/ui/KkRehearsalEditor';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { ADD_SONG, EDITOR_TOOLS_LABEL, MUSIC_END, NO_MUSIC } from '../edit-copy';
import type { SongIntake } from '../hooks/use-song-intake';

interface RehearsalEditEndToolsProps {
  intake: SongIntake;
  empty: boolean;
}

export const RehearsalEditEndTools: FC<RehearsalEditEndToolsProps> = ({ intake, empty }) => {
  const { playback } = useEditor();
  const title = empty ? NO_MUSIC : MUSIC_END;
  const length = clockOf(playback.length);
  const fact = empty ? null : <KkRehearsalEditor.Fact text={length} />;
  const emphasis: KkRehearsalEditorEmphasis = empty ? 'main' : 'plain';
  const addAtEnd = (): void => {
    intake.add(null);
  };

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={title} number={null} />
        {fact}
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="add"
          text={ADD_SONG}
          emphasis={emphasis}
          disabled={intake.busy}
          onPress={addAtEnd}
        />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Tools>
  );
};
