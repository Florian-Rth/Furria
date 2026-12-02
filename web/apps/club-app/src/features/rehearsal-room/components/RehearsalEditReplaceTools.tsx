import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import {
  APPEND_AS_NEW,
  CANCEL,
  EDITOR_TOOLS_LABEL,
  onlyThisOf,
  REPLACE_CANCEL,
  replaceTitleOf,
  WITH_REPLACE,
} from '../edit-copy';
import { replacementFactOf } from '../edit-view';
import type { ActiveReplacement, SongReplacement } from '../hooks/use-song-replacement';

interface RehearsalEditReplaceToolsProps {
  replacement: SongReplacement;
  active: ActiveReplacement;
}

export const RehearsalEditReplaceTools: FC<RehearsalEditReplaceToolsProps> = ({
  replacement,
  active,
}) => {
  const { target, view } = active;
  const title = replaceTitleOf(target.name);
  const fact = replacementFactOf(view);
  const onlyThisText = onlyThisOf(target.number);
  const asking =
    view.kind === 'asking' ? (
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="check"
          text={WITH_REPLACE}
          emphasis="main"
          onPress={replacement.withNeighbours}
        />
        <KkRehearsalEditor.Tile icon="music" text={onlyThisText} onPress={replacement.onlyThis} />
      </KkRehearsalEditor.Row>
    ) : null;
  const noMatch =
    view.kind === 'noMatch' ? (
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="add"
          text={APPEND_AS_NEW}
          emphasis="main"
          onPress={replacement.appendAsNew}
        />
      </KkRehearsalEditor.Row>
    ) : null;
  const close =
    view.kind === 'applying' ? null : (
      <KkRehearsalEditor.Leave
        text={CANCEL}
        label={REPLACE_CANCEL}
        kind="cancel"
        onPress={replacement.cancel}
      />
    );

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={title} number={target.number} />
        <KkRehearsalEditor.Fact text={fact} />
        {close}
      </KkRehearsalEditor.Caption>
      {asking}
      {noMatch}
    </KkRehearsalEditor.Tools>
  );
};
