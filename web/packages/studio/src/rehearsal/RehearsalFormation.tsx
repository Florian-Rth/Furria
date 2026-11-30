import type { FormationDot, FormationPoint } from '@furria/studio/rehearsal-formation';
import { formationDotKindOf } from '@furria/studio/rehearsal-formation';
import type { StageFit } from '@furria/studio/Stage';
import { Stage } from '@furria/studio/Stage';
import type { StudioStage } from '@furria/studio/studio-schemas';
import type { KkStageInkDensity } from '@furria/ui/KkStageInk';
import type { FC } from 'react';

interface RehearsalFormationProps {
  label?: string;
  stage: StudioStage;
  dots: readonly FormationDot[];
  way: readonly FormationPoint[] | null;
  density: KkStageInkDensity;
  glide?: boolean;
  frontLabel?: string;
  fit?: StageFit;
  centre?: boolean;
}

export const RehearsalFormation: FC<RehearsalFormationProps> = ({
  label,
  stage,
  dots,
  way,
  density,
  glide = false,
  frontLabel,
  fit,
  centre,
}) => {
  const ownWay = way === null ? null : <Stage.Path points={way} kind="way" />;
  const marks = dots.map((dot) => {
    const kind = formationDotKindOf(dot);

    return (
      <Stage.Dot
        key={dot.spotId}
        x={dot.x}
        y={dot.y}
        number={dot.number}
        kind={kind}
        density={density}
        glide={glide}
      />
    );
  });

  return (
    <Stage
      label={label}
      stage={stage}
      viewpoint="dancers"
      density={density}
      frontLabel={frontLabel}
      fit={fit}
      centre={centre}
    >
      {ownWay}
      {marks}
    </Stage>
  );
};
