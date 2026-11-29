import type { StageDot } from '@furria/studio/practice-stage';
import { Stage } from '@furria/studio/Stage';
import type { StudioStage } from '@furria/studio/studio-schemas';
import type { KkRehearsalEditorStillState } from '@furria/ui/KkRehearsalEditor';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';

interface RehearsalEditStillProps {
  stage: StudioStage;
  dots: readonly StageDot[];
  text: string;
  label: string;
  state: KkRehearsalEditorStillState;
  onPress: () => void;
}

export const RehearsalEditStill: FC<RehearsalEditStillProps> = ({
  stage,
  dots,
  text,
  label,
  state,
  onPress,
}) => {
  const marks = dots.map((dot) => (
    <Stage.Dot
      key={dot.spotId}
      x={dot.x}
      y={dot.y}
      number={dot.number}
      kind={dot.kind}
      density="thumb"
    />
  ));
  const figure = (
    <Stage stage={stage} viewpoint="dancers" density="thumb">
      {marks}
    </Stage>
  );

  return (
    <KkRehearsalEditor.Still
      label={label}
      text={text}
      figure={figure}
      state={state}
      onPress={onPress}
    />
  );
};
