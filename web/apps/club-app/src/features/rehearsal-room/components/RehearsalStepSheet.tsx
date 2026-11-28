import { RehearsalFormation } from '@furria/studio/RehearsalFormation';
import type { StudioStage } from '@furria/studio/studio-schemas';
import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkButton } from '@furria/ui/KkButton';
import { KkIcon } from '@furria/ui/KkIcon';
import { KkRehearsalStep } from '@furria/ui/KkRehearsalStep';
import type { FC } from 'react';
import {
  AUDIENCE,
  CLOSE_LABEL,
  NEXT_STEP,
  PRACTISE_FROM_HERE,
  PREVIOUS_STEP,
  SHOW_STAGE,
  SHOW_VIDEO,
  STEP_SHEET_LABEL,
} from '../rehearsal-copy';
import type { StepPicture, StepSheetView } from '../steps-view';
import { stepPlacesOf } from '../steps-view';
import { RehearsalStepNav } from './RehearsalStepNav';
import { RehearsalStepVideo } from './RehearsalStepVideo';

interface RehearsalStepSheetProps {
  sheet: StepSheetView;
  stage: StudioStage;
  picture: StepPicture;
  onSwap: () => void;
  onSwitch: (stepId: number) => void;
  onClose: () => void;
  onPractise: ((stepId: number) => void) | null;
}

const switcherOf = (
  stepId: number | null,
  onSwitch: (stepId: number) => void,
): (() => void) | null =>
  stepId === null
    ? null
    : () => {
        onSwitch(stepId);
      };

export const RehearsalStepSheet: FC<RehearsalStepSheetProps> = ({
  sheet,
  stage,
  picture,
  onSwap,
  onSwitch,
  onClose,
  onPractise,
}) => {
  const { step } = sheet;
  const places = stepPlacesOf(step.video !== null, picture);
  const stageDensity = places.stage === 'main' ? 'full' : 'thumb';
  const swapLabel = places.stage === 'inset' ? SHOW_STAGE : SHOW_VIDEO;
  const openPrevious = switcherOf(sheet.previousId, onSwitch);
  const openNext = switcherOf(sheet.nextId, onSwitch);
  const navigation = (
    <>
      <RehearsalStepNav label={PREVIOUS_STEP} icon="back" onSelect={openPrevious} />
      <RehearsalStepNav label={NEXT_STEP} icon="chevron" onSelect={openNext} />
    </>
  );
  const videoLayer =
    step.video === null ? null : (
      <KkRehearsalStep.Layer place={places.video}>
        <RehearsalStepVideo video={step.video} title={sheet.title} />
      </KkRehearsalStep.Layer>
    );
  const swap =
    step.video === null ? null : <KkRehearsalStep.Swap label={swapLabel} onSwap={onSwap} />;
  const you =
    sheet.you === null ? null : (
      <KkRehearsalStep.You text={sheet.you.text} state={sheet.you.state} />
    );
  const practiseStep =
    onPractise === null
      ? null
      : () => {
          onPractise(step.stepId);
        };
  const practise =
    practiseStep === null ? null : (
      <KkButton fullWidth startIcon={<KkIcon name="play" size="small" />} onClick={practiseStep}>
        {PRACTISE_FROM_HERE}
      </KkButton>
    );

  return (
    <KkBottomDrawer open label={STEP_SHEET_LABEL} closeLabel={CLOSE_LABEL} onClose={onClose}>
      <KkRehearsalStep label={sheet.title}>
        <KkRehearsalStep.Head
          number={step.number}
          title={sheet.title}
          context={sheet.context}
          actions={navigation}
        />
        <KkRehearsalStep.Picture>
          {videoLayer}
          <KkRehearsalStep.Layer place={places.stage}>
            <RehearsalFormation
              label={sheet.title}
              stage={stage}
              dots={step.dots}
              way={step.ownWay}
              density={stageDensity}
              frontLabel={AUDIENCE}
            />
          </KkRehearsalStep.Layer>
          {swap}
        </KkRehearsalStep.Picture>
        {you}
        {practise}
      </KkRehearsalStep>
    </KkBottomDrawer>
  );
};
