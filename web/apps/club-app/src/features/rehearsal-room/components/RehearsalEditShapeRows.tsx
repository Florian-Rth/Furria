import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useFormationShapes } from '../hooks/use-formation-shapes';

export const RehearsalEditShapeRows: FC = () => {
  const shapes = useFormationShapes();
  const rows = shapes.rows.map((row) => {
    const tiles = row.options.map((option) => (
      <KkRehearsalEditor.Tile
        key={option.shape}
        icon={option.icon}
        text={option.text}
        disabled={option.locked}
        onPress={option.apply}
      />
    ));

    return <KkRehearsalEditor.Row key={row.key}>{tiles}</KkRehearsalEditor.Row>;
  });

  return <>{rows}</>;
};
