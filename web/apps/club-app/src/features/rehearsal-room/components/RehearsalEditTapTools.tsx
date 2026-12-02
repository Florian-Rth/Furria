import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { CANCEL, DONE, EDITOR_TOOLS_LABEL, STEP_ENDS_HERE, TAPS_CANCEL } from '../edit-copy';
import type { StepTapsView } from '../hooks/use-step-taps';
import { RehearsalEditBorderShift } from './RehearsalEditBorderShift';

interface RehearsalEditTapToolsProps {
  taps: StepTapsView;
}

export const RehearsalEditTapTools: FC<RehearsalEditTapToolsProps> = ({ taps }) => {
  const fact = taps.fact === null ? null : <KkRehearsalEditor.Fact text={taps.fact} tone="blue" />;

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={taps.title} number={taps.number} />
        {fact}
        <KkRehearsalEditor.Leave
          text={CANCEL}
          label={TAPS_CANCEL}
          kind="cancel"
          onPress={taps.cancel}
        />
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Row>
        <RehearsalEditBorderShift shift={taps.shift} />
        <KkRehearsalEditor.Go text={STEP_ENDS_HERE} disabled={taps.tapLocked} onPress={taps.tap} />
        <KkRehearsalEditor.Tile icon="check" text={DONE} onPress={taps.done} />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Tools>
  );
};
