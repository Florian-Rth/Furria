import Box from '@mui/material/Box';
import type { FC } from 'react';
import { useFreeDesignActions } from '../free-design-context';
import type { FreeLayerHit } from '../hooks/use-clothing-free-design-page';

const HIT_ROLE = 'button';
const HIT_PAINT = { outline: 'none' } as const;

interface ClothingFreeDesignLayerHitProps {
  hit: FreeLayerHit;
}

export const ClothingFreeDesignLayerHit: FC<ClothingFreeDesignLayerHitProps> = ({ hit }) => {
  const actions = useFreeDesignActions();
  const { layer } = hit;
  const transform = `translate(${layer.cxMm} ${layer.cyMm}) rotate(${layer.rotationDeg}) scale(${layer.scale}) translate(${-layer.widthMm / 2} ${-layer.heightMm / 2})`;
  const hitId = `layer:${layer.id}`;
  const focus = (): void => {
    actions.focusLayer(layer.id);
  };

  return (
    <Box
      component="rect"
      data-kk-plan-id={hitId}
      transform={transform}
      width={layer.widthMm}
      height={layer.heightMm}
      fill="transparent"
      tabIndex={0}
      role={HIT_ROLE}
      aria-label={hit.label}
      aria-pressed={hit.selected}
      onFocus={focus}
      sx={HIT_PAINT}
    />
  );
};
