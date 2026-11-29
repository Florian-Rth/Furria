import type { FormationShape } from '@furria/studio/formation-shapes';
import { shapedFormationOf, shapeFitsOf } from '@furria/studio/formation-shapes';
import type { KkIconName } from '@furria/ui/KkIcon';
import { useEditor } from '../edit-context';
import { shapedTextOf, shapeTextOf } from '../edit-copy';
import { useFormation } from '../formation-context';

const SHAPE_ROWS: readonly (readonly FormationShape[])[] = [
  ['line', 'circle', 'block'],
  ['rowAcross', 'rowDeep', 'mirror'],
];

const SHAPE_ICONS: Record<FormationShape, KkIconName> = {
  line: 'shapeLine',
  circle: 'shapeCircle',
  block: 'shapeBlock',
  rowAcross: 'rowAcross',
  rowDeep: 'rowDeep',
  mirror: 'mirror',
};

export interface ShapeOption {
  shape: FormationShape;
  icon: KkIconName;
  text: string;
  locked: boolean;
  apply: () => void;
}

export interface ShapeRow {
  key: string;
  options: readonly ShapeOption[];
}

export interface FormationShapes {
  open: boolean;
  scope: string;
  rows: readonly ShapeRow[];
  close: () => void;
}

export const useFormationShapes = (): FormationShapes => {
  const { playback } = useEditor();
  const { sheet, closeSheet, scopeIds, scopeText, formation, wayStart, place } = useFormation();
  const spots = { spotIds: scopeIds, current: formation, wayStart };
  const optionOf = (shape: FormationShape): ShapeOption => ({
    shape,
    icon: SHAPE_ICONS[shape],
    text: shapeTextOf(shape),
    locked: !shapeFitsOf(shape, spots),
    apply: () => {
      closeSheet();
      place(shapedFormationOf(shape, spots, playback.stage), shapedTextOf(shape));
    },
  });

  return {
    open: sheet === 'shapes',
    scope: scopeText,
    rows: SHAPE_ROWS.map((row) => ({ key: row.join('-'), options: row.map(optionOf) })),
    close: closeSheet,
  };
};
