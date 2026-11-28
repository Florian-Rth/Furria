import { RehearsalFormation } from '@furria/studio/RehearsalFormation';
import { useRehearsalLoop } from '@furria/studio/use-rehearsal-loop';
import { KkRehearsalLanding } from '@furria/ui/KkRehearsalLanding';
import type { FC } from 'react';
import type { LandingStageView } from '../landing-view';
import { AUDIENCE, LOOP_LABEL, LOOP_TOGGLE, stageLabelOf } from '../rehearsal-copy';

interface RehearsalLandingStageProps {
  view: LandingStageView;
  practiseFrom: ((stepId: number) => void) | null;
}

export const RehearsalLandingStage: FC<RehearsalLandingStageProps> = ({ view, practiseFrom }) => {
  const loop = useRehearsalLoop(view.frames.length);
  const frame = view.frames[loop.index] ?? null;
  const dots = frame?.dots ?? [];
  const shownStepId = frame?.stepId ?? null;
  const label = stageLabelOf(
    loop.index,
    view.frames.length,
    view.ownPlace,
    practiseFrom !== null && shownStepId !== null,
  );
  const practiseShown =
    practiseFrom === null || shownStepId === null
      ? null
      : () => {
          practiseFrom(shownStepId);
        };
  const pips =
    view.frames.length === 0 ? null : (
      <KkRehearsalLanding.Pips label={LOOP_LABEL} count={view.frames.length} index={loop.index} />
    );
  const toggle = loop.playable ? (
    <KkRehearsalLanding.Loop label={LOOP_TOGGLE} playing={loop.playing} onToggle={loop.toggle} />
  ) : null;

  return (
    <KkRehearsalLanding.Stage>
      <KkRehearsalLanding.Reach label={label} onSelect={practiseShown}>
        <RehearsalFormation
          stage={view.stage}
          dots={dots}
          way={null}
          density="card"
          frontLabel={AUDIENCE}
          glide
        />
      </KkRehearsalLanding.Reach>
      {pips}
      {toggle}
    </KkRehearsalLanding.Stage>
  );
};
