import { KkButton } from '@furria/ui/KkButton';
import { KkRehearsalSteps } from '@furria/ui/KkRehearsalSteps';
import type { FC } from 'react';
import { Fragment } from 'react';
import type { RehearsalSteps } from '../hooks/use-rehearsal-steps';
import { MAKE_STEPS, NO_STEPS, STEPS_LABEL } from '../rehearsal-copy';
import { linkPropsOf } from '../rehearsal-link-props';
import { RehearsalStepRow } from './RehearsalStepRow';
import { RehearsalStepSheet } from './RehearsalStepSheet';

interface RehearsalStepsBodyProps {
  steps: RehearsalSteps;
}

export const RehearsalStepsBody: FC<RehearsalStepsBodyProps> = ({ steps }) => {
  const { model, sheet } = steps;

  if (model === null || steps.sections.length === 0) {
    const editorLink = steps.editorLink === null ? null : linkPropsOf(steps.editorLink);
    const action = editorLink === null ? null : <KkButton {...editorLink}>{MAKE_STEPS}</KkButton>;

    return (
      <KkRehearsalSteps label={STEPS_LABEL}>
        <KkRehearsalSteps.Empty title={NO_STEPS}>{action}</KkRehearsalSteps.Empty>
      </KkRehearsalSteps>
    );
  }

  const sections = steps.sections.map((section) => {
    const title = section.title === null ? null : <KkRehearsalSteps.Part title={section.title} />;
    const items = section.items.map((item) =>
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

    return (
      <Fragment key={section.key}>
        {title}
        <KkRehearsalSteps.Group>{items}</KkRehearsalSteps.Group>
      </Fragment>
    );
  });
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
    <KkRehearsalSteps label={STEPS_LABEL}>
      {sections}
      {sheetView}
    </KkRehearsalSteps>
  );
};
