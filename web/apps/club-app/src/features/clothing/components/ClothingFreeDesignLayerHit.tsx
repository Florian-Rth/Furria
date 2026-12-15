import type { FC } from 'react';
import type { FreeLayer } from '../free-design';

interface ClothingFreeDesignLayerHitProps {
  layer: FreeLayer;
}

export const ClothingFreeDesignLayerHit: FC<ClothingFreeDesignLayerHitProps> = ({ layer }) => {
  const transform = `translate(${layer.cxMm} ${layer.cyMm}) rotate(${layer.rotationDeg}) scale(${layer.scale}) translate(${-layer.widthMm / 2} ${-layer.heightMm / 2})`;
  const hitId = `layer:${layer.id}`;

  return (
    <rect
      data-kk-plan-id={hitId}
      transform={transform}
      width={layer.widthMm}
      height={layer.heightMm}
      fill="transparent"
    />
  );
};
