import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { FreeLayer } from '../free-design';
import { useFreeDesignContext } from '../free-design-context';
import {
  BIGGER_LABEL,
  SIZE_LABEL,
  SMALLER_LABEL,
  sizeReadout,
  TURN_LABEL,
  TURN_LEFT_LABEL,
  TURN_RIGHT_LABEL,
  turnReadout,
} from '../free-design-copy';

const STEP_ROW = { alignItems: 'center', gap: 1 } as const;
const STEP_NAME = { flex: 1 } as const;
const STEP_VALUE = { minWidth: '4.5rem', textAlign: 'center' } as const;

interface ClothingFreeDesignLayerStepsProps {
  layer: FreeLayer;
}

export const ClothingFreeDesignLayerSteps: FC<ClothingFreeDesignLayerStepsProps> = ({ layer }) => {
  const page = useFreeDesignContext();
  const smaller = (): void => {
    page.scaleBy(-1);
  };
  const bigger = (): void => {
    page.scaleBy(1);
  };
  const left = (): void => {
    page.turnBy(-1);
  };
  const right = (): void => {
    page.turnBy(1);
  };
  const size = sizeReadout(page.selectedHeightMm ?? 0);
  const turn = turnReadout(layer.rotationDeg);

  return (
    <Stack sx={{ gap: 1 }}>
      <Stack direction="row" sx={STEP_ROW}>
        <KkText variant="subtitle2" sx={STEP_NAME}>
          {SIZE_LABEL}
        </KkText>
        <KkIconButton label={SMALLER_LABEL} icon="subtract" onClick={smaller} />
        <KkText variant="body2" sx={STEP_VALUE}>
          {size}
        </KkText>
        <KkIconButton label={BIGGER_LABEL} icon="add" onClick={bigger} />
      </Stack>
      <Stack direction="row" sx={STEP_ROW}>
        <KkText variant="subtitle2" sx={STEP_NAME}>
          {TURN_LABEL}
        </KkText>
        <KkIconButton label={TURN_LEFT_LABEL} icon="rotateLeft" onClick={left} />
        <KkText variant="body2" sx={STEP_VALUE}>
          {turn}
        </KkText>
        <KkIconButton label={TURN_RIGHT_LABEL} icon="rotate" onClick={right} />
      </Stack>
    </Stack>
  );
};
