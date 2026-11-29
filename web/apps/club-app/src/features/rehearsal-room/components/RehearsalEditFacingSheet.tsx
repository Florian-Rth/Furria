import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkCompass } from '@furria/ui/KkCompass';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { FACING, FACING_COMPASS, FACING_FREE, FACING_FREE_LABEL } from '../edit-copy';
import { useFormationFacing } from '../hooks/use-formation-facing';
import { CLOSE_LABEL } from '../rehearsal-copy';

export const RehearsalEditFacingSheet: FC = () => {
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
    <KkBottomDrawer
      open={facing.open}
      label={FACING}
      closeLabel={CLOSE_LABEL}
      onClose={facing.close}
    >
      <KkRehearsalEditor.Sheet>
        <KkRehearsalEditor.Caption>
          <KkRehearsalEditor.Title text={FACING} />
          <KkRehearsalEditor.Fact text={facing.scope} />
        </KkRehearsalEditor.Caption>
        <KkCompass label={FACING_COMPASS}>
          {arrows}
          <KkCompass.Free
            text={FACING_FREE}
            label={FACING_FREE_LABEL}
            pressed={facing.freePressed}
            onPress={facing.free}
          />
        </KkCompass>
      </KkRehearsalEditor.Sheet>
    </KkBottomDrawer>
  );
};
