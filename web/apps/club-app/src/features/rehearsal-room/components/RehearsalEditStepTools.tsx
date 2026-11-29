import type { TimedStudioStep } from '@furria/studio/music-timeline';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { BORDER_FITS, EDITOR_TOOLS_LABEL, FORMATION, SPLIT, STEP_MORE } from '../edit-copy';
import { useNaming } from '../hooks/use-naming';
import { useStepTools } from '../hooks/use-step-tools';
import { RehearsalEditBorderShift } from './RehearsalEditBorderShift';
import { RehearsalEditNameSheet } from './RehearsalEditNameSheet';
import { RehearsalEditStepMenu } from './RehearsalEditStepMenu';

interface RehearsalEditStepToolsProps {
  step: TimedStudioStep;
}

export const RehearsalEditStepTools: FC<RehearsalEditStepToolsProps> = ({ step }) => {
  const naming = useNaming();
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
          <KkRehearsalEditor.Tile icon="formation" text={FORMATION} onPress={tools.openFormation} />
          <RehearsalEditBorderShift shift={tools.shift} />
          <KkRehearsalEditor.More
            label={STEP_MORE}
            open={tools.menu.open}
            onPress={tools.openMenu}
          />
        </KkRehearsalEditor.Row>
      </KkRehearsalEditor.Tools>
      <RehearsalEditStepMenu menu={tools.menu} />
      <RehearsalEditNameSheet flow={naming} />
    </>
  );
};
