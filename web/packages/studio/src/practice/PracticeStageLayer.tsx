import { PracticeStageScene } from '@furria/studio/PracticeStageScene';
import { PRACTICE_FRONT, practiceStageLabelOf } from '@furria/studio/practice-copy';
import type { StageScene } from '@furria/studio/practice-stage';
import { stageSummaryOf } from '@furria/studio/practice-stage';
import { Stage } from '@furria/studio/Stage';
import type { StageFrame } from '@furria/studio/stage-framing';
import { mirroredFrameOf } from '@furria/studio/stage-framing';
import { mirroredPathsOf } from '@furria/studio/studio-formation';
import type { Studio } from '@furria/studio/studio-schemas';
import type { StudioPlayback } from '@furria/studio/use-studio-playback';
import type { FC } from 'react';

interface PracticeStageLayerProps {
  studio: Studio;
  playback: StudioPlayback;
  frame: StageFrame;
  mirrored?: boolean;
}

export const PracticeStageLayer: FC<PracticeStageLayerProps> = ({
  studio,
  playback,
  frame,
  mirrored = false,
}) => {
  const { stage, ownSpotId, player, countMarks, state, steps } = playback;
  const paths = mirrored ? mirroredPathsOf(playback.paths) : playback.paths;
  const shownFrame = mirrored ? mirroredFrameOf(frame) : frame;
  const scene: StageScene = { paths, spots: studio.spots, ownSpotId, stage };
  const ownPath = paths.find((path) => path.spotId === ownSpotId) ?? null;
  const label = practiceStageLabelOf(stageSummaryOf(studio.spots, ownSpotId));

  return (
    <Stage
      label={label}
      stage={stage}
      viewpoint="dancers"
      fit="contain"
      frame={shownFrame}
      frontLabel={PRACTICE_FRONT}
      mirrored={mirrored}
    >
      <PracticeStageScene
        player={player}
        scene={scene}
        ownPath={ownPath}
        marks={countMarks}
        loop={state.loop}
        steps={steps}
        gliding={!state.playing}
      />
    </Stage>
  );
};
