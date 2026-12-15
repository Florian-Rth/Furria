import { KkPrintStage } from '@furria/ui/KkPrintStage';
import { KkText } from '@furria/ui/KkText';
import { PRINT_STAGE_UNITS, printAreaFrameOf } from '@furria/ui/print-stage-geometry';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { DesignPlate } from '../design-plates';
import { outlineColourOf } from '../design-plates';

const PLATE_SPAN = { width: '100%', maxWidth: 'none', marginInline: 0 } as const;
const PLATE_COLUMN = { gap: 0.5, minWidth: 0, width: '5.5rem' } as const;

const FABRIC_CORNER = PRINT_STAGE_UNITS * 0.06;

interface ClothingDesignPlateProps {
  plate: DesignPlate;
  fabric: string;
}

export const ClothingDesignPlate: FC<ClothingDesignPlateProps> = ({ plate, fabric }) => {
  const frame = printAreaFrameOf(plate.rect, plate.printBox.maxWidthMm, plate.printBox.maxHeightMm);
  const outline = outlineColourOf(fabric);
  const caption =
    plate.caption === null ? null : (
      <KkText variant="caption" tone="secondary" clamp={1}>
        {plate.caption}
      </KkText>
    );

  return (
    <Stack sx={PLATE_COLUMN}>
      <KkPrintStage sx={PLATE_SPAN}>
        <KkPrintStage.Overlay label={plate.name}>
          <rect
            width={PRINT_STAGE_UNITS}
            height={PRINT_STAGE_UNITS}
            rx={FABRIC_CORNER}
            fill={fabric}
            data-clothing-plate-fabric
          />
          <rect
            x={frame.x}
            y={frame.y}
            width={frame.width}
            height={frame.height}
            fill="none"
            stroke={outline}
            strokeWidth={1}
            strokeDasharray="4 3"
            vectorEffect="non-scaling-stroke"
          />
          <KkPrintStage.Ink rect={plate.rect} printBox={plate.printBox} layers={plate.ink} />
        </KkPrintStage.Overlay>
      </KkPrintStage>
      <Stack sx={{ minWidth: 0 }}>
        <KkText variant="caption" clamp={1}>
          {plate.name}
        </KkText>
        {caption}
      </Stack>
    </Stack>
  );
};
