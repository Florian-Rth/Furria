import type { FC } from 'react';
import type { KkPrintBox, KkPrintInkLayer, KkPrintRect } from '../../print-stage-geometry';
import { printAreaFrameOf } from '../../print-stage-geometry';
import { KkPrintStageInkLayer } from './KkPrintStageInkLayer';

interface KkPrintStageInkProps {
  rect: KkPrintRect;
  printBox: KkPrintBox;
  layers: readonly KkPrintInkLayer[];
}

export const KkPrintStageInk: FC<KkPrintStageInkProps> = ({ rect, printBox, layers }) => {
  const frame = printAreaFrameOf(rect, printBox.maxWidthMm, printBox.maxHeightMm);
  const transform = `translate(${frame.x} ${frame.y}) scale(${frame.unitsPerMm})`;
  const drawn = layers.map((layer) => <KkPrintStageInkLayer key={layer.key} layer={layer} />);

  return (
    <g transform={transform} pointerEvents="none" aria-hidden data-kk-print-ink-area>
      {drawn}
    </g>
  );
};
