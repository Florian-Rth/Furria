import type { TimedStudioStep } from '@furria/studio/music-timeline';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import {
  BORDER_FITS,
  EDITOR_TOOLS_LABEL,
  FORMATION,
  SPLIT,
  STEP_MORE,
  STEP_MORE_TITLE,
} from '../edit-copy';
import { useNaming } from '../hooks/use-naming';
import { useStepTools } from '../hooks/use-step-tools';
import { RehearsalEditBorderShift } from './RehearsalEditBorderShift';
import { RehearsalEditNameField } from './RehearsalEditNameField';
import { RehearsalEditNameSheet } from './RehearsalEditNameSheet';
import { RehearsalEditStepMenu } from './RehearsalEditStepMenu';
import { RehearsalEditStepMenuRows } from './RehearsalEditStepMenuRows';

interface RehearsalEditStepToolsProps {
  step: TimedStudioStep;
}

export const RehearsalEditStepTools: FC<RehearsalEditStepToolsProps> = ({ step }) => {
  const { wide } = useEditor();
  const naming = useNaming();
  const tools = useStepTools(step, naming.start);
  const more = wide ? null : (
    <KkRehearsalEditor.More label={STEP_MORE} open={tools.menu.open} onPress={tools.openMenu} />
  );
  const menuRows = (
    <KkRehearsalEditor.Section label={STEP_MORE_TITLE}>
      <KkRehearsalEditor.Heading text={STEP_MORE_TITLE} />
      <KkRehearsalEditor.Rows>
        <RehearsalEditStepMenuRows menu={tools.menu} />
      </KkRehearsalEditor.Rows>
    </KkRehearsalEditor.Section>
  );
  const inlineMenu = naming.editing ? <RehearsalEditNameField flow={naming} /> : menuRows;
  const inline = wide ? inlineMenu : null;
  const sheets = wide ? null : (
    <>
      <RehearsalEditStepMenu menu={tools.menu} />
      <RehearsalEditNameSheet flow={naming} />
    </>
  );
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
          {more}
        </KkRehearsalEditor.Row>
        {inline}
      </KkRehearsalEditor.Tools>
      {sheets}
    </>
  );
};
