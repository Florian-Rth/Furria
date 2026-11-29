import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import {
  BRING_BACK,
  EDITOR_TOOLS_LABEL,
  ONE_BY_ONE,
  STEP_DELETE,
  UNSELECT_LOOSE,
} from '../edit-copy';
import type { LooseCaption } from '../edit-view';
import type { EditorLoose } from '../hooks/use-loose-steps';

interface RehearsalEditLooseToolsProps {
  loose: EditorLoose;
  caption: LooseCaption;
}

export const RehearsalEditLooseTools: FC<RehearsalEditLooseToolsProps> = ({ loose, caption }) => {
  const fact = caption.names === null ? null : <KkRehearsalEditor.Fact text={caption.names} />;
  const bringBackLocked = loose.busy || !caption.canBringBack;

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Close label={UNSELECT_LOOSE} onPress={loose.unselect} />
        <KkRehearsalEditor.Title text={caption.title} />
        {fact}
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="music"
          text={BRING_BACK}
          emphasis="main"
          disabled={bringBackLocked}
          onPress={loose.bringBack}
        />
        <KkRehearsalEditor.Tile
          icon="list"
          text={ONE_BY_ONE}
          disabled={loose.busy}
          onPress={loose.openList}
        />
        <KkRehearsalEditor.Tile
          icon="delete"
          text={STEP_DELETE}
          disabled={loose.busy}
          onPress={loose.remove}
        />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Tools>
  );
};
