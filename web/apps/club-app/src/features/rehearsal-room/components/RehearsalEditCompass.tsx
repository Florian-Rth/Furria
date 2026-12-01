import { KkCompass } from '@furria/ui/KkCompass';
import type { FC } from 'react';
import { FACING_COMPASS, FACING_FREE, FACING_FREE_LABEL } from '../edit-copy';
import { useFormationFacing } from '../hooks/use-formation-facing';

export const RehearsalEditCompass: FC = () => {
  const facing = useFormationFacing();
  const arrows = facing.arrows.map((arrow) => (
    <KkCompass.Arrow
      key={arrow.point}
      degrees={arrow.point}
      label={arrow.label}
      pressed={arrow.pressed}
      onPress={arrow.choose}
    />
  ));

  return (
    <KkCompass label={FACING_COMPASS}>
      {arrows}
      <KkCompass.Free
        text={FACING_FREE}
        label={FACING_FREE_LABEL}
        pressed={facing.freePressed}
        onPress={facing.free}
      />
    </KkCompass>
  );
};
