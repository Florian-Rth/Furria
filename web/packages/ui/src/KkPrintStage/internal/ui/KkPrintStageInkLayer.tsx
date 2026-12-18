import type { FC } from 'react';
import { useId } from 'react';
import type { KkPrintInkLayer } from '../../print-stage-geometry';
import { printInkTransformOf } from '../../print-stage-geometry';

interface KkPrintStageInkLayerProps {
  layer: KkPrintInkLayer;
}

export const KkPrintStageInkLayer: FC<KkPrintStageInkLayerProps> = ({ layer }) => {
  const filterId = useId();
  const transform = printInkTransformOf(layer.transform);

  if (layer.kind === 'path') {
    return (
      <g transform={transform} data-kk-print-ink="path">
        <path d={layer.pathData} fill={layer.colour} />
      </g>
    );
  }

  const tint =
    layer.colour === null ? null : (
      <filter id={filterId} colorInterpolationFilters="sRGB">
        <feFlood floodColor={layer.colour} />
        <feComposite in2="SourceAlpha" operator="in" />
      </filter>
    );
  const filter = layer.colour === null ? undefined : `url(#${filterId})`;

  return (
    <g transform={transform} data-kk-print-ink="image">
      {tint}
      <image
        href={layer.src}
        width={layer.widthMm}
        height={layer.heightMm}
        preserveAspectRatio="xMidYMid meet"
        filter={filter}
      />
    </g>
  );
};
