import type { PlotFont, PrintElement, PrintPlacement } from '@/features/clothing/print-schemas';
import { PrintPlacementSchema } from '@/features/clothing/print-schemas';
import {
  NUMBER_CHARS_MAX,
  SLOT_COUNT_MAX,
  TEXT_CHARS_MAX,
  TEXT_HEIGHT_MAX_MM,
  TEXT_HEIGHT_MIN_MM,
} from './print-copy';
import type { PrintTemplateSlotFields } from './print-requests';
import type { PrintTemplateSlot } from './print-schemas';

export interface SlotDraft {
  key: number;
  placement: PrintPlacement;
  element: PrintElement;
  maxChars: string;
  fontKey: PlotFont;
  plotFoilId: number | null;
  textHeightMm: string;
}

const DEFAULT_MAX_CHARS: Record<PrintElement, string> = { logo: '', text: '12', number: '2' };
const DEFAULT_TEXT_HEIGHTS: Record<PrintElement, string> = { logo: '', text: '60', number: '200' };
const CHAR_LIMITS: Record<Exclude<PrintElement, 'logo'>, number> = {
  text: TEXT_CHARS_MAX,
  number: NUMBER_CHARS_MAX,
};

export const slotDraftOf = (slot: PrintTemplateSlot, key: number): SlotDraft => ({
  key,
  placement: slot.placement,
  element: slot.element,
  maxChars: slot.maxChars === null ? DEFAULT_MAX_CHARS[slot.element] : String(slot.maxChars),
  fontKey: slot.fontKey ?? 'block',
  plotFoilId: slot.plotFoilId,
  textHeightMm:
    slot.textHeightMm === null ? DEFAULT_TEXT_HEIGHTS[slot.element] : String(slot.textHeightMm),
});

export const freePlacementOf = (slots: readonly SlotDraft[]): PrintPlacement | null =>
  PrintPlacementSchema.options.find((placement) =>
    slots.every((slot) => slot.placement !== placement),
  ) ?? null;

export const newSlotDraftOf = (
  placement: PrintPlacement,
  key: number,
  plotFoilId: number | null,
): SlotDraft => ({
  key,
  placement,
  element: 'text',
  maxChars: DEFAULT_MAX_CHARS.text,
  fontKey: 'block',
  plotFoilId,
  textHeightMm: DEFAULT_TEXT_HEIGHTS.text,
});

export const withElement = (slot: SlotDraft, element: PrintElement): SlotDraft => ({
  ...slot,
  element,
  maxChars: DEFAULT_MAX_CHARS[element],
  textHeightMm: DEFAULT_TEXT_HEIGHTS[element],
});

const charsOf = (slot: SlotDraft): number | null => {
  if (slot.element === 'logo') {
    return null;
  }
  const chars = Number(slot.maxChars);

  return Number.isInteger(chars) && chars >= 1 && chars <= CHAR_LIMITS[slot.element] ? chars : null;
};

export const charsLimitOf = (element: PrintElement): number =>
  element === 'logo' ? 0 : CHAR_LIMITS[element];

const textHeightOf = (slot: SlotDraft): number | null => {
  if (slot.element === 'logo') {
    return null;
  }
  const height = Number(slot.textHeightMm);

  return Number.isInteger(height) && height >= TEXT_HEIGHT_MIN_MM && height <= TEXT_HEIGHT_MAX_MM
    ? height
    : null;
};

const isSlotComplete = (slot: SlotDraft): boolean =>
  slot.plotFoilId !== null &&
  (slot.element === 'logo' || (charsOf(slot) !== null && textHeightOf(slot) !== null));

export const areSlotsValid = (slots: readonly SlotDraft[]): boolean =>
  slots.length > 0 &&
  slots.length <= SLOT_COUNT_MAX &&
  new Set(slots.map((slot) => slot.placement)).size === slots.length &&
  slots.every(isSlotComplete);

export const slotFieldsOf = (slot: SlotDraft): PrintTemplateSlotFields => ({
  placement: slot.placement,
  element: slot.element,
  maxChars: charsOf(slot),
  fontKey: slot.element === 'logo' ? null : slot.fontKey,
  plotFoilId: slot.plotFoilId ?? 0,
  textHeightMm: textHeightOf(slot),
});

export const movedSlots = (
  slots: readonly SlotDraft[],
  key: number,
  step: -1 | 1,
): readonly SlotDraft[] => {
  const from = slots.findIndex((slot) => slot.key === key);
  const to = from + step;

  if (from < 0 || to < 0 || to >= slots.length) {
    return slots;
  }
  const next = [...slots];
  const [moved] = next.splice(from, 1);

  if (moved !== undefined) {
    next.splice(to, 0, moved);
  }

  return next;
};
