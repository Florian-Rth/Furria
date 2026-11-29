import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { EDITOR_TOOLS_LABEL } from '../edit-copy';
import type { ChainSong } from '../edit-view';
import { useLineContext } from '../hooks/use-line-context';

interface RehearsalEditLineToolsProps {
  chain: readonly ChainSong[];
}

export const RehearsalEditLineTools: FC<RehearsalEditLineToolsProps> = ({ chain }) => {
  const context = useLineContext(chain);
  const fact = context.fact === null ? null : <KkRehearsalEditor.Fact text={context.fact} />;

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={context.title} number={context.number} />
        {fact}
      </KkRehearsalEditor.Caption>
    </KkRehearsalEditor.Tools>
  );
};
