import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { CANCEL, EDITOR_TOOLS_LABEL, SWAP, SWAP_CANCEL } from '../edit-copy';
import type { StepSwapView } from '../hooks/use-step-swap';

const IGNORE = (): void => undefined;

interface RehearsalEditSwapToolsProps {
  swap: StepSwapView;
}

export const RehearsalEditSwapTools: FC<RehearsalEditSwapToolsProps> = ({ swap }) => {
  const fact = swap.fact === null ? null : <KkRehearsalEditor.Fact text={swap.fact} tone="blue" />;
  const locked = swap.swap === null;
  const press = swap.swap ?? IGNORE;

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={swap.title} />
        {fact}
        <KkRehearsalEditor.Leave
          text={CANCEL}
          label={SWAP_CANCEL}
          kind="cancel"
          onPress={swap.cancel}
        />
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Go icon="swap" text={SWAP} disabled={locked} onPress={press} />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Tools>
  );
};
