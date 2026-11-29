import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { EDITOR_TOOLS_LABEL, STEP_STARTS_HERE } from '../edit-copy';
import type { ChainSong } from '../edit-view';
import { useFreeLine } from '../hooks/use-free-line';
import { useLineContext } from '../hooks/use-line-context';

interface RehearsalEditLineToolsProps {
  chain: readonly ChainSong[];
  onOpenTaps: (fromSeconds: number) => void;
}

export const RehearsalEditLineTools: FC<RehearsalEditLineToolsProps> = ({ chain, onOpenTaps }) => {
  const context = useLineContext(chain);
  const line = useFreeLine(onOpenTaps);
  const fact = context.fact === null ? null : <KkRehearsalEditor.Fact text={context.fact} />;
  const start =
    chain.length === 0 ? null : (
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Go
          icon="stepStart"
          text={STEP_STARTS_HERE}
          disabled={line.startLocked}
          onPress={line.start}
        />
      </KkRehearsalEditor.Row>
    );

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={context.title} number={context.number} />
        {fact}
      </KkRehearsalEditor.Caption>
      {start}
    </KkRehearsalEditor.Tools>
  );
};
