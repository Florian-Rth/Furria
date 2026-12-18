import type { KkPrintBox, KkPrintRect } from '@furria/ui/print-stage-geometry';
import type {
  PlotFont,
  PrintElement,
  PrintPlacement,
  PrintSlotFill,
  PrintTemplateSlot,
} from '@/features/clothing/print-schemas';
import { PrintPlacementSchema } from '@/features/clothing/print-schemas';
import { presetPrintBoxOf } from './print-area-draft';
import {
  FIXED_TEXT_MAX,
  NUMBER_CHARS_MAX,
  PART_COUNT_MAX,
  PART_KIND_LABELS,
  PART_SAMPLES,
  TEXT_CHARS_MAX,
} from './print-copy';
import type { PrintReferenceArea } from './print-schemas';

export type PartKind = keyof typeof PART_KIND_LABELS;

export interface PartDraft {
  key: number;
  kind: PartKind;
  placement: PrintPlacement;
  box: KkPrintRect;
  fixedText: string;
  fixedLogoId: number | null;
  maxChars: string;
  fontKey: PlotFont;
  plotFoilId: number | null;
}

export interface PartArea extends KkPrintBox {
  placement: PrintPlacement;
  articleName: string | null;
  colourHex: string | null;
}

interface PartNature {
  element: PrintElement;
  fill: PrintSlotFill;
}

const NATURES: Record<PartKind, PartNature> = {
  fixedText: { element: 'text', fill: 'fixed' },
  fixedLogo: { element: 'logo', fill: 'fixed' },
  groupName: { element: 'text', fill: 'groupName' },
  memberLogo: { element: 'logo', fill: 'member' },
  memberText: { element: 'text', fill: 'member' },
  memberNumber: { element: 'number', fill: 'member' },
};
const PART_KINDS: readonly PartKind[] = [
  'fixedText',
  'fixedLogo',
  'groupName',
  'memberLogo',
  'memberText',
  'memberNumber',
];
const DEFAULT_MAX_CHARS = { memberText: '12', memberNumber: '2' } as const;
const DEFAULT_FONT: PlotFont = 'block';
const USUAL_PLACEMENT: PrintPlacement = 'backCenter';
const PART_GAP = 0.04;
const TEXT_SIZE = { width: 1, height: 0.16 };
const LOGO_SIZE = { width: 0.4, height: 0.28 };
const SMALLEST_SIDE = 0.03;
const SAME_SIZE = 1e-6;

export const isLogoPart = (kind: PartKind): boolean => NATURES[kind].element === 'logo';

export const partKindOf = (id: string): PartKind | undefined =>
  PART_KINDS.find((kind) => kind === id);

export const partKindChoices = PART_KINDS.map((kind) => ({
  id: kind,
  label: PART_KIND_LABELS[kind],
}));

const kindOfSlot = (slot: PrintTemplateSlot): PartKind =>
  PART_KINDS.find(
    (kind) => NATURES[kind].element === slot.element && NATURES[kind].fill === slot.fill,
  ) ?? 'memberText';

export const charsLimitOf = (kind: PartKind): number | null => {
  if (kind === 'memberText') {
    return TEXT_CHARS_MAX;
  }

  return kind === 'memberNumber' ? NUMBER_CHARS_MAX : null;
};

const defaultMaxCharsOf = (kind: PartKind): string =>
  kind === 'memberText' || kind === 'memberNumber' ? DEFAULT_MAX_CHARS[kind] : '';

export const partDraftOf = (slot: PrintTemplateSlot, key: number): PartDraft => {
  const kind = kindOfSlot(slot);

  return {
    key,
    kind,
    placement: slot.placement,
    box: { left: slot.boxLeft, top: slot.boxTop, width: slot.boxWidth, height: slot.boxHeight },
    fixedText: slot.fixedText ?? '',
    fixedLogoId: slot.fixedLogoId,
    maxChars: slot.maxChars === null ? defaultMaxCharsOf(kind) : String(slot.maxChars),
    fontKey: slot.fontKey ?? DEFAULT_FONT,
    plotFoilId: slot.plotFoilId,
  };
};

const freeBoxOf = (kind: PartKind, siblings: readonly PartDraft[]): KkPrintRect => {
  const size = isLogoPart(kind) ? LOGO_SIZE : TEXT_SIZE;
  const below = siblings.reduce(
    (lowest, { box }) => Math.max(lowest, box.top + box.height + PART_GAP),
    0,
  );

  return { left: (1 - size.width) / 2, top: Math.min(below, 1 - size.height), ...size };
};

export const newPartOf = (
  kind: PartKind,
  placement: PrintPlacement,
  key: number,
  parts: readonly PartDraft[],
  plotFoilId: number | null,
): PartDraft => {
  const siblings = parts.filter((part) => part.placement === placement);
  const last = siblings[siblings.length - 1];

  return {
    key,
    kind,
    placement,
    box: freeBoxOf(kind, siblings),
    fixedText: '',
    fixedLogoId: null,
    maxChars: defaultMaxCharsOf(kind),
    fontKey: last?.fontKey ?? DEFAULT_FONT,
    plotFoilId: last?.plotFoilId ?? plotFoilId,
  };
};

const charsOf = (part: PartDraft): number | null => {
  const limit = charsLimitOf(part.kind);
  const chars = Number(part.maxChars);

  return limit !== null && Number.isInteger(chars) && chars >= 1 && chars <= limit ? chars : null;
};

export const isPartComplete = (part: PartDraft): boolean => {
  if (part.plotFoilId === null) {
    return false;
  }

  switch (part.kind) {
    case 'fixedText': {
      const length = part.fixedText.trim().length;
      return length > 0 && length <= FIXED_TEXT_MAX;
    }
    case 'fixedLogo':
      return part.fixedLogoId !== null;
    case 'memberText':
    case 'memberNumber':
      return charsOf(part) !== null;
    case 'groupName':
    case 'memberLogo':
      return true;
  }
};

const slotOf = (part: PartDraft): PrintTemplateSlot => ({
  placement: part.placement,
  element: NATURES[part.kind].element,
  fill: NATURES[part.kind].fill,
  fixedText: part.kind === 'fixedText' ? part.fixedText.trim() : null,
  fixedLogoId: part.kind === 'fixedLogo' ? part.fixedLogoId : null,
  maxChars: charsOf(part),
  fontKey: isLogoPart(part.kind) ? null : part.fontKey,
  boxLeft: part.box.left,
  boxTop: part.box.top,
  boxWidth: part.box.width,
  boxHeight: part.box.height,
  plotFoilId: part.plotFoilId ?? 0,
});

const byReadingOrder = (first: PartDraft, second: PartDraft): number =>
  PrintPlacementSchema.options.indexOf(first.placement) -
    PrintPlacementSchema.options.indexOf(second.placement) ||
  first.box.top - second.box.top ||
  first.box.left - second.box.left;

export const slotsOf = (parts: readonly PartDraft[]): PrintTemplateSlot[] =>
  [...parts].sort(byReadingOrder).map(slotOf);

export const canAddPart = (parts: readonly PartDraft[]): boolean => parts.length < PART_COUNT_MAX;

export const sampleSlotOf = (part: PartDraft): PrintTemplateSlot => {
  const slot = slotOf(part);
  if (part.kind === 'fixedText' || part.kind === 'fixedLogo') {
    return slot;
  }

  return {
    ...slot,
    element: 'text',
    fill: 'fixed',
    fontKey: part.fontKey,
    fixedText: PART_SAMPLES[part.kind],
  };
};

export const partNameOf = (part: PartDraft): string => {
  const text = part.fixedText.trim();

  return part.kind === 'fixedText' && text !== '' ? text : PART_KIND_LABELS[part.kind];
};

export const partAreaOf = (
  placement: PrintPlacement,
  references: readonly PrintReferenceArea[],
): PartArea => {
  const reference = references.find((area) => area.placement === placement);

  return reference === undefined
    ? { placement, articleName: null, colourHex: null, ...presetPrintBoxOf(placement) }
    : reference;
};

export const firstPlacementOf = (
  parts: readonly PartDraft[],
  references: readonly PrintReferenceArea[],
): PrintPlacement => {
  const used = PrintPlacementSchema.options.find((placement) =>
    parts.some((part) => part.placement === placement),
  );
  const offered = references.map((area) => area.placement);

  return (
    used ?? (offered.includes(USUAL_PLACEMENT) ? USUAL_PLACEMENT : offered[0]) ?? USUAL_PLACEMENT
  );
};

const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

const heldInside = (next: KkPrintRect, held: KkPrintRect): KkPrintRect => {
  const moves =
    Math.abs(next.width - held.width) < SAME_SIZE &&
    Math.abs(next.height - held.height) < SAME_SIZE;
  if (moves) {
    return {
      ...held,
      left: clamp(next.left, 0, 1 - held.width),
      top: clamp(next.top, 0, 1 - held.height),
    };
  }
  const left = clamp(next.left, 0, 1 - SMALLEST_SIDE);
  const top = clamp(next.top, 0, 1 - SMALLEST_SIDE);

  return {
    left,
    top,
    width: clamp(next.left + next.width, left + SMALLEST_SIDE, 1) - left,
    height: clamp(next.top + next.height, top + SMALLEST_SIDE, 1) - top,
  };
};

export const sheetRectOf = (area: KkPrintBox): KkPrintRect => {
  const longestMm = Math.max(area.maxWidthMm, area.maxHeightMm);
  const width = area.maxWidthMm / longestMm;
  const height = area.maxHeightMm / longestMm;

  return { left: (1 - width) / 2, top: (1 - height) / 2, width, height };
};

export const boxOnSheetOf = (box: KkPrintRect, sheet: KkPrintRect): KkPrintRect => ({
  left: sheet.left + box.left * sheet.width,
  top: sheet.top + box.top * sheet.height,
  width: box.width * sheet.width,
  height: box.height * sheet.height,
});

export const boxFromSheetOf = (
  placed: KkPrintRect,
  sheet: KkPrintRect,
  held: KkPrintRect,
): KkPrintRect =>
  heldInside(
    {
      left: (placed.left - sheet.left) / sheet.width,
      top: (placed.top - sheet.top) / sheet.height,
      width: placed.width / sheet.width,
      height: placed.height / sheet.height,
    },
    held,
  );

export const centredBoxOf = (box: KkPrintRect): KkPrintRect => ({
  ...box,
  left: (1 - box.width) / 2,
});

export const fullWidthBoxOf = (box: KkPrintRect): KkPrintRect => ({ ...box, left: 0, width: 1 });
