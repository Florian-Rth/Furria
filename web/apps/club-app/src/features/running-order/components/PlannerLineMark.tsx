import { toImageSource } from '@furria/ui/image-source';
import { KkPictureMark } from '@furria/ui/KkPictureMark';
import type { FC } from 'react';
import { toActGlyph } from '@/features/running-order/running-order-copy';
import type { ActRef } from '@/features/running-order/schemas';

interface PlannerLineMarkProps {
  act: Pick<ActRef, 'name' | 'group'>;
}

export const PlannerLineMark: FC<PlannerLineMarkProps> = ({ act }) => {
  const group = act.group;
  const image = toImageSource(group?.picture ?? null, 'groupPicture');
  const icon = toActGlyph(act);

  return (
    <KkPictureMark
      image={image}
      tone={group?.tone ?? null}
      clubIcon={group?.icon ?? null}
      icon={icon}
      alt={group?.name ?? act.name}
    />
  );
};
