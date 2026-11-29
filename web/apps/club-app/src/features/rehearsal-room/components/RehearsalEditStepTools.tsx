import type { TimedStudioStep } from '@furria/studio/music-timeline';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { BORDER_FITS, EDITOR_TOOLS_LABEL, SPLIT, STEP_MORE } from '../edit-copy';
import { useStepName } from '../hooks/use-step-name';
import { useStepTools } from '../hooks/use-step-tools';
import { RehearsalEditBorderShift } from './RehearsalEditBorderShift';
import { RehearsalEditStepMenu } from './RehearsalEditStepMenu';
import { RehearsalEditStepNameSheet } from './RehearsalEditStepNameSheet';

interface RehearsalEditStepToolsProps {
  step: TimedStudioStep;
}

export const RehearsalEditStepTools: FC<RehearsalEditStepToolsProps> = ({ step }) => {
  const naming = useStepName();
  const tools = useStepTools(step, naming.start);
  const fact =
    tools.fact === null ? null : <KkRehearsalEditor.Fact text={tools.fact} tone={tools.factTone} />;
  const first =
    tools.check === null ? (
      <KkRehearsalEditor.Tile
        icon="split"
        text={SPLIT}
        disabled={tools.splitLocked}
        onPress={tools.split}
      />
    ) : (
      <KkRehearsalEditor.Tile
        icon="check"
        text={BORDER_FITS}
        emphasis="main"
        onPress={tools.fits}
      />
    );

  return (
    <>
      <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
        <KkRehearsalEditor.Caption>
          <KkRehearsalEditor.Title text={tools.title} number={tools.number} />
          {fact}
        </KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Row>
          {first}
          <RehearsalEditBorderShift shift={tools.shift} />
          <KkRehearsalEditor.More
            label={STEP_MORE}
            open={tools.menu.open}
            onPress={tools.openMenu}
          />
        </KkRehearsalEditor.Row>
      </KkRehearsalEditor.Tools>
      <RehearsalEditStepMenu menu={tools.menu} />
      <RehearsalEditStepNameSheet flow={naming} />
    </>
  );
};
