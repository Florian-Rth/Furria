import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import {
  BRING_BACK,
  DONE,
  EDITOR_TOOLS_LABEL,
  LOOSE_TITLE,
  ONE_BY_ONE,
  STEP_DELETE,
  UNSELECT_LOOSE,
} from '../edit-copy';
import type { LooseCaption } from '../edit-view';
import type { EditorLoose } from '../hooks/use-loose-steps';
import { RehearsalEditLooseList } from './RehearsalEditLooseList';

interface RehearsalEditLooseToolsProps {
  loose: EditorLoose;
  caption: LooseCaption;
}

export const RehearsalEditLooseTools: FC<RehearsalEditLooseToolsProps> = ({ loose, caption }) => {
  const fact = caption.names === null ? null : <KkRehearsalEditor.Fact text={caption.names} />;
  const { wide } = useEditor();
  const bringBackLocked = loose.busy || !caption.canBringBack;
  const oneByOne = wide ? null : (
    <KkRehearsalEditor.Tile
      icon="list"
      text={ONE_BY_ONE}
      disabled={loose.busy}
      onPress={loose.openList}
    />
  );
  const list = wide ? (
    <KkRehearsalEditor.Section label={LOOSE_TITLE}>
      <KkRehearsalEditor.Heading text={LOOSE_TITLE} />
      <RehearsalEditLooseList loose={loose} />
    </KkRehearsalEditor.Section>
  ) : null;

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={caption.title} />
        {fact}
        <KkRehearsalEditor.Leave
          text={DONE}
          label={UNSELECT_LOOSE}
          kind="done"
          onPress={loose.unselect}
        />
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="music"
          text={BRING_BACK}
          emphasis="main"
          disabled={bringBackLocked}
          onPress={loose.bringBack}
        />
        {oneByOne}
        <KkRehearsalEditor.Tile
          icon="delete"
          text={STEP_DELETE}
          disabled={loose.busy}
          onPress={loose.remove}
        />
      </KkRehearsalEditor.Row>
      {list}
    </KkRehearsalEditor.Tools>
  );
};
