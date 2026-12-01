import { KkStageName } from '@furria/ui/KkStageName';
import type { FC } from 'react';
import type { FormationName } from '../formation-view';

interface RehearsalEditStageNamesProps {
  names: readonly FormationName[];
}

export const RehearsalEditStageNames: FC<RehearsalEditStageNamesProps> = ({ names }) =>
  names.map((name) => (
    <KkStageName
      key={name.key}
      x={name.x}
      y={name.y}
      dx={name.dx}
      dy={name.dy}
      name={name.name}
      free={name.free}
      selected={name.selected}
      size={name.size}
    />
  ));
