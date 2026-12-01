import { RehearsalFormation } from '@furria/studio/RehearsalFormation';
import { useRehearsalLoop } from '@furria/studio/use-rehearsal-loop';
import { KkChip } from '@furria/ui/KkChip';
import { KkMeta } from '@furria/ui/KkMeta';
import { KkRehearsalLanding } from '@furria/ui/KkRehearsalLanding';
import type { FC } from 'react';
import type { LandingStageView } from '../landing-view';
import { AUDIENCE, LOOP_TOGGLE, NO_FORMATION, stageLabelOf } from '../rehearsal-copy';

interface RehearsalLandingStageProps {
  view: LandingStageView;
  practiseFrom: ((stepId: number) => void) | null;
}

export const RehearsalLandingStage: FC<RehearsalLandingStageProps> = ({ view, practiseFrom }) => {
  const loop = useRehearsalLoop(view.frames.length);
  const frame = view.frames[loop.index] ?? null;
  const dots = frame?.dots ?? [];
  const shownStepId = frame?.stepId ?? null;
  const label =
    frame === null
      ? NO_FORMATION
      : stageLabelOf(
          loop.index,
          view.frames.length,
          view.ownPlace,
          practiseFrom !== null && shownStepId !== null,
        );
  const centre = frame !== null;
  const empty =
    frame === null ? (
      <KkRehearsalLanding.Overlay>
        <KkMeta tone="faint">{NO_FORMATION}</KkMeta>
      </KkRehearsalLanding.Overlay>
    ) : null;
  const practiseShown =
    practiseFrom === null || shownStepId === null
      ? null
      : () => {
          practiseFrom(shownStepId);
        };
  const pips =
    view.frames.length > 1 ? (
      <KkRehearsalLanding.Pips count={view.frames.length} index={loop.index} />
    ) : null;
  const place = (
    <KkChip tone={view.place.tone} size="small">
      {view.place.label}
    </KkChip>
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
          fit="contain"
          frontLabel={AUDIENCE}
          centre={centre}
          glide
        />
        {empty}
      </KkRehearsalLanding.Reach>
      <KkRehearsalLanding.Foot>
        {pips}
        <KkRehearsalLanding.FootEnd>
          {place}
          {toggle}
        </KkRehearsalLanding.FootEnd>
      </KkRehearsalLanding.Foot>
    </KkRehearsalLanding.Stage>
  );
};
