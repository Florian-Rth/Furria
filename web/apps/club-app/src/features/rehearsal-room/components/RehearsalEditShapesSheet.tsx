import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { SHAPES } from '../edit-copy';
import { useFormationShapes } from '../hooks/use-formation-shapes';
import { CLOSE_LABEL } from '../rehearsal-copy';

export const RehearsalEditShapesSheet: FC = () => {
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

  return (
    <KkBottomDrawer
      open={shapes.open}
      label={SHAPES}
      closeLabel={CLOSE_LABEL}
      onClose={shapes.close}
    >
      <KkRehearsalEditor.Sheet>
        <KkRehearsalEditor.Caption>
          <KkRehearsalEditor.Title text={SHAPES} />
          <KkRehearsalEditor.Fact text={shapes.scope} />
        </KkRehearsalEditor.Caption>
        {rows}
      </KkRehearsalEditor.Sheet>
    </KkBottomDrawer>
  );
};
