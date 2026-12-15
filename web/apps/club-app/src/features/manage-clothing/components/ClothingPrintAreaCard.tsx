import { KkIconButton } from '@furria/ui/KkIconButton';
import { KkNumberField } from '@furria/ui/KkNumberField';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkSelectField } from '@furria/ui/KkSelectField';
import { KkTextField } from '@furria/ui/KkTextField';
import Stack from '@mui/material/Stack';
import type { ChangeEvent, FC } from 'react';
import type { PrintAreaControl } from '../hooks/use-print-areas-editor';
import {
  MM_STEP_LABELS,
  PRINT_AREA_HEIGHT_LABEL,
  PRINT_AREA_NAME_LABEL,
  PRINT_AREA_NAME_MAX,
  PRINT_AREA_REMOVE,
  PRINT_AREA_SIZE_MAX_MM,
  PRINT_AREA_SIZE_MIN_MM,
  PRINT_AREA_WIDTH_LABEL,
  SLOT_PLACEMENT_LABEL,
} from '../print-copy';

interface ClothingPrintAreaCardProps {
  control: PrintAreaControl;
}

export const ClothingPrintAreaCard: FC<ClothingPrintAreaCardProps> = ({ control }) => {
  const { area } = control;
  const fieldName = `print-area-${area.key}`;
  const changeName = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    control.setName(event.target.value);
  };

  return (
    <KkPanel variant="block" highlight={control.selected}>
      <Stack
        data-clothing-print-area
        onFocusCapture={control.select}
        onPointerDown={control.select}
        sx={{ gap: 1.5, minWidth: 0 }}
      >
        <Stack direction="row" sx={{ gap: 1, alignItems: 'flex-start', minWidth: 0 }}>
          <KkTextField
            name={`${fieldName}-name`}
            label={PRINT_AREA_NAME_LABEL}
            value={area.name}
            onChange={changeName}
            maxLength={PRINT_AREA_NAME_MAX}
            required
            sx={{ flex: 1 }}
          />
          <KkIconButton label={PRINT_AREA_REMOVE} icon="delete" onClick={control.remove} />
        </Stack>
        <KkSelectField
          name={`${fieldName}-placement`}
          label={SLOT_PLACEMENT_LABEL}
          value={area.placement}
          options={control.placementOptions}
          onChange={control.choosePlacement}
        />
        <Stack direction="row" sx={{ gap: 1, minWidth: 0 }}>
          <KkNumberField
            name={`${fieldName}-width`}
            label={PRINT_AREA_WIDTH_LABEL}
            value={area.maxWidthMm}
            onChange={control.setMaxWidth}
            stepLabels={MM_STEP_LABELS}
            min={PRINT_AREA_SIZE_MIN_MM}
            max={PRINT_AREA_SIZE_MAX_MM}
            sx={{ flex: 1, minWidth: 0 }}
          />
          <KkNumberField
            name={`${fieldName}-height`}
            label={PRINT_AREA_HEIGHT_LABEL}
            value={area.maxHeightMm}
            onChange={control.setMaxHeight}
            stepLabels={MM_STEP_LABELS}
            min={PRINT_AREA_SIZE_MIN_MM}
            max={PRINT_AREA_SIZE_MAX_MM}
            sx={{ flex: 1, minWidth: 0 }}
          />
        </Stack>
      </Stack>
    </KkPanel>
  );
};
