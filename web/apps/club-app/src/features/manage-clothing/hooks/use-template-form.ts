import type { KkSelectOption } from '@furria/ui/KkSelectField';
import { useState } from 'react';
import {
  PlotFontSchema,
  PrintElementSchema,
  PrintPlacementSchema,
} from '@/features/clothing/print-schemas';
import { useClothingHubContext } from '../clothing-hub-context';
import { usePrintTemplateChange, usePrintTemplateCreation } from '../print-api';
import {
  foilOptionLabelOf,
  placementOptionOf,
  SLOT_COUNT_MAX,
  SLOTS_INVALID,
  TEMPLATE_NAME_INVALID,
  TEMPLATE_NAME_MAX,
} from '../print-copy';
import type { PrintTemplateFields } from '../print-requests';
import type { ManagedPlotFoil, ManagedPrintTemplate } from '../print-schemas';
import type { SlotDraft } from '../template-draft';
import {
  areSlotsValid,
  freePlacementOf,
  movedSlots,
  newSlotDraftOf,
  slotDraftOf,
  slotFieldsOf,
  withElement,
} from '../template-draft';

export interface SlotControl {
  slot: SlotDraft;
  isFirst: boolean;
  isLast: boolean;
  placementOptions: readonly KkSelectOption[];
  foilOptions: readonly KkSelectOption[];
  foilHex: string | null;
  choosePlacement: (value: string) => void;
  chooseElement: (value: string) => void;
  setMaxChars: (value: string) => void;
  setTextHeight: (value: string) => void;
  chooseFont: (value: string) => void;
  chooseFoil: (value: string) => void;
  moveUp: () => void;
  moveDown: () => void;
  remove: () => void;
}

export interface TemplateForm {
  isNew: boolean;
  name: string;
  setName: (name: string) => void;
  nameError: string | undefined;
  isActive: boolean;
  setActive: (isActive: boolean) => void;
  slots: readonly SlotControl[];
  canAddSlot: boolean;
  addSlot: () => void;
  slotsError: string | undefined;
  saving: boolean;
  save: () => void;
}

const foilOptionsOf = (
  foils: readonly ManagedPlotFoil[],
  heldId: number | null,
): readonly KkSelectOption[] =>
  foils
    .filter((foil) => !foil.isRetired || foil.plotFoilId === heldId)
    .map((foil) => ({
      value: String(foil.plotFoilId),
      label: foilOptionLabelOf(foil.name, foil.isRetired, foil.isInStock),
    }));

const placementOptionsOf = (
  slots: readonly SlotDraft[],
  slot: SlotDraft,
): readonly KkSelectOption[] =>
  PrintPlacementSchema.options
    .filter(
      (placement) =>
        placement === slot.placement ||
        slots.every((other) => other.key === slot.key || other.placement !== placement),
    )
    .map(placementOptionOf);

const nameFits = (name: string): boolean =>
  name.trim().length > 0 && name.trim().length <= TEMPLATE_NAME_MAX;

export const useTemplateForm = (
  template: ManagedPrintTemplate | null,
  foils: readonly ManagedPlotFoil[],
  nextSortOrder: number,
): TemplateForm => {
  const hub = useClothingHubContext();
  const creation = usePrintTemplateCreation();
  const change = usePrintTemplateChange();
  const [name, setName] = useState(template?.name ?? '');
  const [isActive, setActive] = useState(template?.isActive ?? true);
  const [slots, setSlots] = useState<readonly SlotDraft[]>(
    () => template?.slots.map((slot, index) => slotDraftOf(slot, index + 1)) ?? [],
  );
  const [nextKey, setNextKey] = useState((template?.slots.length ?? 0) + 1);
  const [touched, setTouched] = useState(false);
  const saving = creation.isPending || change.isPending;
  const firstFoilId =
    foils.find((foil) => !foil.isRetired && foil.isInStock)?.plotFoilId ??
    foils.find((foil) => !foil.isRetired)?.plotFoilId ??
    null;
  const freePlacement = freePlacementOf(slots);
  const nameValid = nameFits(name);
  const slotsValid = areSlotsValid(slots);

  const update = (key: number, edit: (slot: SlotDraft) => SlotDraft): void => {
    setSlots((held) => held.map((slot) => (slot.key === key ? edit(slot) : slot)));
  };

  const controlOf = (slot: SlotDraft, index: number): SlotControl => ({
    slot,
    isFirst: index === 0,
    isLast: index === slots.length - 1,
    placementOptions: placementOptionsOf(slots, slot),
    foilOptions: foilOptionsOf(foils, slot.plotFoilId),
    foilHex: foils.find((foil) => foil.plotFoilId === slot.plotFoilId)?.colourHex ?? null,
    choosePlacement: (value) => {
      const placement = PrintPlacementSchema.safeParse(value);
      if (placement.success) {
        update(slot.key, (held) => ({ ...held, placement: placement.data }));
      }
    },
    chooseElement: (value) => {
      const element = PrintElementSchema.safeParse(value);
      if (element.success) {
        update(slot.key, (held) => withElement(held, element.data));
      }
    },
    setMaxChars: (value) => {
      update(slot.key, (held) => ({ ...held, maxChars: value }));
    },
    setTextHeight: (value) => {
      update(slot.key, (held) => ({ ...held, textHeightMm: value }));
    },
    chooseFont: (value) => {
      const font = PlotFontSchema.safeParse(value);
      if (font.success) {
        update(slot.key, (held) => ({ ...held, fontKey: font.data }));
      }
    },
    chooseFoil: (value) => {
      const plotFoilId = Number(value);
      update(slot.key, (held) => ({
        ...held,
        plotFoilId: Number.isInteger(plotFoilId) && plotFoilId > 0 ? plotFoilId : null,
      }));
    },
    moveUp: () => {
      setSlots((held) => movedSlots(held, slot.key, -1));
    },
    moveDown: () => {
      setSlots((held) => movedSlots(held, slot.key, 1));
    },
    remove: () => {
      setSlots((held) => held.filter((candidate) => candidate.key !== slot.key));
    },
  });

  const fields = (): PrintTemplateFields => ({
    name: name.trim(),
    sortOrder: template?.sortOrder ?? nextSortOrder,
    isActive,
    slots: slots.map(slotFieldsOf),
  });

  const save = (): void => {
    setTouched(true);
    if (!nameValid || !slotsValid) {
      return;
    }
    if (template === null) {
      void creation.mutateAsync(fields()).then(
        (created) => {
          hub.openTemplate(created.printTemplateId);
        },
        () => undefined,
      );
      return;
    }
    change.mutate({ printTemplateId: template.printTemplateId, fields: fields() });
  };

  return {
    isNew: template === null,
    name,
    setName,
    nameError: touched && !nameValid ? TEMPLATE_NAME_INVALID : undefined,
    isActive,
    setActive,
    slots: slots.map(controlOf),
    canAddSlot: freePlacement !== null && slots.length < SLOT_COUNT_MAX,
    addSlot: () => {
      if (freePlacement === null) {
        return;
      }
      setSlots((held) => [...held, newSlotDraftOf(freePlacement, nextKey, firstFoilId)]);
      setNextKey((key) => key + 1);
    },
    slotsError: touched && !slotsValid ? SLOTS_INVALID : undefined,
    saving,
    save,
  };
};
