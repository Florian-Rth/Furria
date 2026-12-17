import type { KkPrintBox, KkPrintRect } from '@furria/ui/print-stage-geometry';
import type { PrintArea, PrintPlacement, PrintSide } from '@/features/clothing/print-schemas';
import {
  PLACEMENT_LABELS,
  PRINT_AREA_NAME_MAX,
  PRINT_AREA_SIZE_MAX_MM,
  PRINT_AREA_SIZE_MIN_MM,
} from './print-copy';
import type { PrintAreaFields } from './print-requests';

export interface PrintAreaDraft {
  key: number;
  name: string;
  side: PrintSide;
  placement: PrintPlacement;
  rect: KkPrintRect;
  maxWidthMm: string;
  maxHeightMm: string;
}

interface PlacementPreset {
  rect: KkPrintRect;
  widthMm: number;
  heightMm: number;
}

export const SIDE_PLACEMENTS: Record<PrintSide, readonly PrintPlacement[]> = {
  front: ['breastLeft', 'breastRight', 'frontCenter', 'sleeveLeft', 'sleeveRight'],
  back: ['backTop', 'backCenter', 'backBottom', 'sleeveLeft', 'sleeveRight'],
};

const PRESETS: Record<PrintPlacement, PlacementPreset> = {
  breastLeft: {
    rect: { left: 0.56, top: 0.26, width: 0.16, height: 0.14 },
    widthMm: 100,
    heightMm: 100,
  },
  breastRight: {
    rect: { left: 0.28, top: 0.26, width: 0.16, height: 0.14 },
    widthMm: 100,
    heightMm: 100,
  },
  frontCenter: {
    rect: { left: 0.32, top: 0.3, width: 0.36, height: 0.32 },
    widthMm: 280,
    heightMm: 300,
  },
  backTop: { rect: { left: 0.3, top: 0.2, width: 0.4, height: 0.12 }, widthMm: 300, heightMm: 80 },
  backCenter: {
    rect: { left: 0.3, top: 0.34, width: 0.4, height: 0.3 },
    widthMm: 300,
    heightMm: 300,
  },
  backBottom: {
    rect: { left: 0.3, top: 0.68, width: 0.4, height: 0.1 },
    widthMm: 300,
    heightMm: 60,
  },
  sleeveLeft: {
    rect: { left: 0.8, top: 0.36, width: 0.1, height: 0.14 },
    widthMm: 80,
    heightMm: 120,
  },
  sleeveRight: {
    rect: { left: 0.1, top: 0.36, width: 0.1, height: 0.14 },
    widthMm: 80,
    heightMm: 120,
  },
};

export const presetPrintBoxOf = (placement: PrintPlacement): KkPrintBox => ({
  maxWidthMm: PRESETS[placement].widthMm,
  maxHeightMm: PRESETS[placement].heightMm,
});

export const areaDraftOf = (area: PrintArea, key: number): PrintAreaDraft => ({
  key,
  name: area.name,
  side: area.side,
  placement: area.placement,
  rect: { left: area.rectLeft, top: area.rectTop, width: area.rectWidth, height: area.rectHeight },
  maxWidthMm: String(area.maxWidthMm),
  maxHeightMm: String(area.maxHeightMm),
});

export const freeSidePlacementOf = (
  areas: readonly PrintAreaDraft[],
  side: PrintSide,
): PrintPlacement | null =>
  SIDE_PLACEMENTS[side].find((placement) => areas.every((area) => area.placement !== placement)) ??
  null;

const SLEEVES: ReadonlySet<PrintPlacement> = new Set<PrintPlacement>(['sleeveLeft', 'sleeveRight']);

const presetRectOf = (side: PrintSide, placement: PrintPlacement): KkPrintRect => {
  const rect = PRESETS[placement].rect;

  return side === 'back' && SLEEVES.has(placement)
    ? { ...rect, left: 1 - rect.left - rect.width }
    : rect;
};

export const newAreaDraftOf = (
  side: PrintSide,
  placement: PrintPlacement,
  key: number,
): PrintAreaDraft => {
  const preset = PRESETS[placement];

  return {
    key,
    name: PLACEMENT_LABELS[placement],
    side,
    placement,
    rect: presetRectOf(side, placement),
    maxWidthMm: String(preset.widthMm),
    maxHeightMm: String(preset.heightMm),
  };
};

const millimetresOf = (text: string): number | null => {
  const value = Number(text);

  return Number.isInteger(value) &&
    value >= PRINT_AREA_SIZE_MIN_MM &&
    value <= PRINT_AREA_SIZE_MAX_MM
    ? value
    : null;
};

const isAreaComplete = (area: PrintAreaDraft): boolean =>
  area.name.trim().length > 0 &&
  area.name.trim().length <= PRINT_AREA_NAME_MAX &&
  millimetresOf(area.maxWidthMm) !== null &&
  millimetresOf(area.maxHeightMm) !== null;

export const areAreasValid = (areas: readonly PrintAreaDraft[]): boolean =>
  new Set(areas.map((area) => area.placement)).size === areas.length && areas.every(isAreaComplete);

export const areaFieldsOf = (area: PrintAreaDraft): PrintAreaFields => ({
  name: area.name.trim(),
  side: area.side,
  placement: area.placement,
  rectLeft: area.rect.left,
  rectTop: area.rect.top,
  rectWidth: area.rect.width,
  rectHeight: area.rect.height,
  maxWidthMm: millimetresOf(area.maxWidthMm) ?? PRINT_AREA_SIZE_MIN_MM,
  maxHeightMm: millimetresOf(area.maxHeightMm) ?? PRINT_AREA_SIZE_MIN_MM,
});

export const printBoxOf = (area: PrintAreaDraft): KkPrintBox | undefined => {
  const maxWidthMm = millimetresOf(area.maxWidthMm);
  const maxHeightMm = millimetresOf(area.maxHeightMm);

  return maxWidthMm === null || maxHeightMm === null ? undefined : { maxWidthMm, maxHeightMm };
};
