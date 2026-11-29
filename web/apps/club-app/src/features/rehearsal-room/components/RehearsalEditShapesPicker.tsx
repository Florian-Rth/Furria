import type { FC } from 'react';
import { SHAPES } from '../edit-copy';
import { useFormationShapes } from '../hooks/use-formation-shapes';
import { RehearsalEditPicker } from './RehearsalEditPicker';
import { RehearsalEditShapeRows } from './RehearsalEditShapeRows';

export const RehearsalEditShapesPicker: FC = () => {
  const shapes = useFormationShapes();

  return (
    <RehearsalEditPicker
      title={SHAPES}
      scope={shapes.scope}
      open={shapes.open}
      onClose={shapes.close}
    >
      <RehearsalEditShapeRows />
    </RehearsalEditPicker>
  );
};
