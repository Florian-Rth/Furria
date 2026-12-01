import { KkButton } from '@furria/ui/KkButton';
import { KkRehearsalSteps } from '@furria/ui/KkRehearsalSteps';
import type { FC } from 'react';
import type { RehearsalSteps } from '../hooks/use-rehearsal-steps';
import { MAKE_STEPS, NO_STEPS, STEPS_TITLE } from '../rehearsal-copy';
import { linkPropsOf } from '../rehearsal-link-props';
import { RehearsalStepRow } from './RehearsalStepRow';
import { RehearsalStepSheet } from './RehearsalStepSheet';

interface RehearsalStepsBodyProps {
  steps: RehearsalSteps;
}

export const RehearsalStepsBody: FC<RehearsalStepsBodyProps> = ({ steps }) => {
  const { model, sheet } = steps;

  if (model === null || steps.items.length === 0) {
    const editorLink = steps.editorLink === null ? null : linkPropsOf(steps.editorLink);
    const action = editorLink === null ? null : <KkButton {...editorLink}>{MAKE_STEPS}</KkButton>;

    return (
      <KkRehearsalSteps label={STEPS_TITLE}>
        <KkRehearsalSteps.Empty title={NO_STEPS}>{action}</KkRehearsalSteps.Empty>
      </KkRehearsalSteps>
    );
  }

  const items = steps.items.map((item) =>
    item.kind === 'gap' ? (
      <KkRehearsalSteps.Gap key={item.key} text={item.text} />
    ) : (
      <RehearsalStepRow
        key={item.key}
        row={item}
        stage={model.stage}
        latest={item.step.stepId === steps.latestStepId}
      />
    ),
  );
  const sheetView =
    sheet === null ? null : (
      <RehearsalStepSheet
        sheet={sheet}
        stage={model.stage}
        picture={steps.picture}
        onSwap={steps.swapPicture}
        onSwitch={steps.switchStep}
        onClose={steps.closeSheet}
        onPractise={steps.practiseFrom}
      />
    );

  return (
    <KkRehearsalSteps label={STEPS_TITLE}>
      <KkRehearsalSteps.Group>{items}</KkRehearsalSteps.Group>
      {sheetView}
    </KkRehearsalSteps>
  );
};
