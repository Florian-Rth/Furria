import { KkPrintStage } from '@furria/ui/KkPrintStage';
import type { FC } from 'react';
import type { FreeStageArea } from '../hooks/use-clothing-free-design-page';
import { ClothingFreeDesignLayerHit } from './ClothingFreeDesignLayerHit';

interface ClothingFreeDesignAreaProps {
  area: FreeStageArea;
}

export const ClothingFreeDesignArea: FC<ClothingFreeDesignAreaProps> = ({ area }) => {
  const { view } = area;
  const printBox = { maxWidthMm: view.area.maxWidthMm, maxHeightMm: view.area.maxHeightMm };
  const frame = view.frame;
  const placed = `translate(${frame.x} ${frame.y}) scale(${frame.unitsPerMm})`;
  const hitId = `area:${view.area.printAreaId}`;
  const hits = area.layers.map((layer) => (
    <ClothingFreeDesignLayerHit key={layer.id} layer={layer} />
  ));

  return (
    <g data-kk-plan-id={hitId}>
      <KkPrintStage.Area rect={view.rect} label={view.area.name} printBox={printBox} />
      <KkPrintStage.Ink rect={view.rect} printBox={printBox} layers={area.ink} />
      <g transform={placed}>{hits}</g>
    </g>
  );
};
