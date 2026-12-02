import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import {
  BAR_ONE,
  BAR_ONE_HERE,
  BEAT,
  BEAT_CLOSE,
  BEAT_MORE,
  BEAT_MORE_TITLE,
  COUNT_CLICK,
  DONE,
  EDITOR_TOOLS_LABEL,
  TEMPO_HERE,
} from '../edit-copy';
import type { SongBeatView } from '../hooks/use-song-beat';
import { RehearsalEditBeatMenu } from './RehearsalEditBeatMenu';
import { RehearsalEditBeatMenuRows } from './RehearsalEditBeatMenuRows';

const IGNORE = (): void => undefined;

interface RehearsalEditBeatToolsProps {
  beat: SongBeatView;
}

export const RehearsalEditBeatTools: FC<RehearsalEditBeatToolsProps> = ({ beat }) => {
  const { wide } = useEditor();
  const barOneHere = beat.barOneHere ?? IGNORE;
  const tempoHere = beat.tempoHere ?? IGNORE;
  const more = wide ? null : (
    <KkRehearsalEditor.More label={BEAT_MORE} open={beat.menu.open} onPress={beat.menu.openMenu} />
  );
  const inline = wide ? (
    <KkRehearsalEditor.Section label={BEAT_MORE_TITLE}>
      <KkRehearsalEditor.Heading text={BEAT_MORE_TITLE} />
      <KkRehearsalEditor.Rows>
        <RehearsalEditBeatMenuRows menu={beat.menu} />
      </KkRehearsalEditor.Rows>
    </KkRehearsalEditor.Section>
  ) : null;
  const sheet = wide ? null : <RehearsalEditBeatMenu menu={beat.menu} />;

  return (
    <>
      <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
        <KkRehearsalEditor.Caption>
          <KkRehearsalEditor.Title text={beat.title} />
          <KkRehearsalEditor.Fact text={beat.fact} />
          <KkRehearsalEditor.Leave
            text={DONE}
            label={BEAT_CLOSE}
            kind="done"
            onPress={beat.close}
          />
        </KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Row>
          <KkRehearsalEditor.Tile
            icon="flag"
            text={BAR_ONE_HERE}
            disabled={beat.barOneHere === null}
            onPress={barOneHere}
          />
          <KkRehearsalEditor.Shift
            text={BAR_ONE}
            label={BAR_ONE}
            earlier={beat.earlier}
            later={beat.later}
          />
          {more}
        </KkRehearsalEditor.Row>
        <KkRehearsalEditor.Chips label={BEAT}>
          <KkRehearsalEditor.Chip
            icon="sound"
            text={COUNT_CLICK}
            pressed={beat.clicks.on}
            onPress={beat.clicks.toggle}
          />
          <KkRehearsalEditor.Chip
            icon="fit"
            text={TEMPO_HERE}
            disabled={beat.tempoHere === null}
            onPress={tempoHere}
          />
        </KkRehearsalEditor.Chips>
        {inline}
      </KkRehearsalEditor.Tools>
      {sheet}
    </>
  );
};
