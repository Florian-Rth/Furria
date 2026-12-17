import type { KkSelectOption } from '@furria/ui/KkSelectField';
import type { KkPrintInkLayer, KkPrintRect } from '@furria/ui/print-stage-geometry';
import { useState } from 'react';
import { useLogoReadings } from '@/features/clothing/hooks/use-logo-aspects';
import type { PlotFacesLoad } from '@/features/clothing/hooks/use-plot-faces';
import { usePlotFaces } from '@/features/clothing/hooks/use-plot-faces';
import type { PlotFont, PrintPlacement } from '@/features/clothing/print-schemas';
import { PrintPlacementSchema } from '@/features/clothing/print-schemas';
import { inkLayerOf, NO_FILLS, plannedLayersOf } from '@/features/clothing/template-design';
import type { PrintLogoKeeping } from '@/features/print-logos/hooks/use-print-logo-keeper';
import { usePrintLogoKeeper } from '@/features/print-logos/hooks/use-print-logo-keeper';
import type { PrintLogo } from '@/features/print-logos/schemas';
import { useClothingHubContext } from '../clothing-hub-context';
import { usePrintTemplateChange, usePrintTemplateCreation } from '../print-api';
import {
  foilOptionLabelOf,
  PARTS_NONE_INVALID,
  PLACEMENT_LABELS,
  partInvalidOf,
  partSizeOf,
  placementPartsLabelOf,
  TEMPLATE_NAME_INVALID,
  TEMPLATE_NAME_MAX,
} from '../print-copy';
import type { PrintTemplateFields } from '../print-requests';
import type { ManagedPlotFoil, ManagedPrintTemplate, PrintReferenceArea } from '../print-schemas';
import type { PartArea, PartDraft, PartKind } from '../template-parts';
import {
  boxFromSheetOf,
  boxOnSheetOf,
  canAddPart,
  centredBoxOf,
  firstPlacementOf,
  fullWidthBoxOf,
  isPartComplete,
  newPartOf,
  partAreaOf,
  partDraftOf,
  partNameOf,
  sampleSlotOf,
  sheetRectOf,
  slotsOf,
} from '../template-parts';

export interface PartControl {
  part: PartDraft;
  name: string;
  size: string;
  selected: boolean;
  foilOptions: readonly KkSelectOption[];
  foilHex: string | null;
  placed: KkPrintRect;
  ink: readonly KkPrintInkLayer[];
  select: () => void;
  edit: (change: Partial<PartDraft>) => void;
  place: (placed: KkPrintRect) => void;
  centre: () => void;
  fillWidth: () => void;
  remove: () => void;
}

export interface TemplateForm {
  isNew: boolean;
  name: string;
  setName: (name: string) => void;
  nameError: string | undefined;
  isActive: boolean;
  setActive: (isActive: boolean) => void;
  placement: PrintPlacement;
  placementOptions: readonly KkSelectOption[];
  choosePlacement: (value: string) => void;
  area: PartArea;
  sheet: KkPrintRect;
  parts: readonly PartControl[];
  selected: PartControl | null;
  canAdd: boolean;
  add: (kind: PartKind) => void;
  clubLogos: PrintLogoKeeping;
  fonts: PlotFacesLoad;
  partsError: string | undefined;
  saving: boolean;
  save: () => void;
}

const CLUB = { kind: 'club' } as const;
const NO_LOGOS: readonly PrintLogo[] = [];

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

const nameFits = (name: string): boolean =>
  name.trim().length > 0 && name.trim().length <= TEMPLATE_NAME_MAX;

const partsErrorOf = (parts: readonly PartDraft[]): string | undefined => {
  if (parts.length === 0) {
    return PARTS_NONE_INVALID;
  }
  const unfinished = parts.find((part) => !isPartComplete(part));

  return unfinished === undefined
    ? undefined
    : partInvalidOf(PLACEMENT_LABELS[unfinished.placement], partNameOf(unfinished));
};

export interface TemplateFormInputs {
  template: ManagedPrintTemplate | null;
  foils: readonly ManagedPlotFoil[];
  referenceAreas: readonly PrintReferenceArea[];
  nextSortOrder: number;
}

export const useTemplateForm = ({
  template,
  foils,
  referenceAreas,
  nextSortOrder,
}: TemplateFormInputs): TemplateForm => {
  const hub = useClothingHubContext();
  const creation = usePrintTemplateCreation();
  const change = usePrintTemplateChange();
  const [name, setName] = useState(template?.name ?? '');
  const [isActive, setActive] = useState(template?.isActive ?? true);
  const [parts, setParts] = useState<readonly PartDraft[]>(
    () => template?.slots.map((slot, index) => partDraftOf(slot, index + 1)) ?? [],
  );
  const [placement, setPlacement] = useState(() => firstPlacementOf(parts, referenceAreas));
  const [selectedKey, setSelectedKey] = useState<number | null>(null);
  const [nextKey, setNextKey] = useState(parts.length + 1);
  const [touched, setTouched] = useState(false);

  const update = (key: number, edit: (part: PartDraft) => PartDraft): void => {
    setParts((held) => held.map((part) => (part.key === key ? edit(part) : part)));
  };

  const clubLogos = usePrintLogoKeeper(CLUB, (printLogoId) => {
    if (selectedKey !== null) {
      update(selectedKey, (part) =>
        part.kind === 'fixedLogo' ? { ...part, fixedLogoId: printLogoId } : part,
      );
    }
  });
  const logos = clubLogos.logos ?? NO_LOGOS;
  const readings = useLogoReadings(logos);
  const usedFonts: PlotFont[] = [...new Set(parts.map((part) => part.fontKey))];
  const fonts = usePlotFaces(usedFonts);
  const area = partAreaOf(placement, referenceAreas);
  const sheet = sheetRectOf(area);
  const nameValid = nameFits(name);
  const invalidParts = partsErrorOf(parts);
  const firstFoilId =
    foils.find((foil) => !foil.isRetired && foil.isInStock)?.plotFoilId ??
    foils.find((foil) => !foil.isRetired)?.plotFoilId ??
    null;

  const inkOf = (part: PartDraft): readonly KkPrintInkLayer[] => {
    const plan = {
      key: part.key,
      slot: sampleSlotOf(part),
      area: {
        printAreaId: part.key,
        name: '',
        side: 'front',
        placement,
        rectLeft: sheet.left,
        rectTop: sheet.top,
        rectWidth: sheet.width,
        rectHeight: sheet.height,
        maxWidthMm: area.maxWidthMm,
        maxHeightMm: area.maxHeightMm,
      },
    } as const;
    const planned = plannedLayersOf([plan], {
      faces: fonts.faces,
      logos,
      logoAspects: readings.aspects,
      foils,
      fills: NO_FILLS,
    });

    return planned.flatMap(({ layer }) => {
      const ink = layer === null ? null : inkLayerOf(layer, { logos, foils });

      return ink === null ? [] : [{ ...ink, key: `part-${part.key}` }];
    });
  };

  const controlOf = (part: PartDraft): PartControl => ({
    part,
    name: partNameOf(part),
    size: partSizeOf(part.box.width * area.maxWidthMm, part.box.height * area.maxHeightMm),
    selected: part.key === selectedKey,
    foilOptions: foilOptionsOf(foils, part.plotFoilId),
    foilHex: foils.find((foil) => foil.plotFoilId === part.plotFoilId)?.colourHex ?? null,
    placed: boxOnSheetOf(part.box, sheet),
    ink: inkOf(part),
    select: () => {
      setSelectedKey(part.key);
    },
    edit: (edits) => {
      update(part.key, (held) => ({ ...held, ...edits }));
    },
    place: (placed) => {
      update(part.key, (held) => ({ ...held, box: boxFromSheetOf(placed, sheet, held.box) }));
    },
    centre: () => {
      update(part.key, (held) => ({ ...held, box: centredBoxOf(held.box) }));
    },
    fillWidth: () => {
      update(part.key, (held) => ({ ...held, box: fullWidthBoxOf(held.box) }));
    },
    remove: () => {
      setParts((held) => held.filter((candidate) => candidate.key !== part.key));
      setSelectedKey(null);
    },
  });

  const fields = (): PrintTemplateFields => ({
    name: name.trim(),
    sortOrder: template?.sortOrder ?? nextSortOrder,
    isActive,
    slots: slotsOf(parts),
  });

  const save = (): void => {
    setTouched(true);
    if (!nameValid || invalidParts !== undefined) {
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

  const controls = parts.filter((part) => part.placement === placement).map(controlOf);

  return {
    isNew: template === null,
    name,
    setName,
    nameError: touched && !nameValid ? TEMPLATE_NAME_INVALID : undefined,
    isActive,
    setActive,
    placement,
    placementOptions: PrintPlacementSchema.options.map((option) => ({
      value: option,
      label: placementPartsLabelOf(
        option,
        parts.filter((part) => part.placement === option).length,
      ),
    })),
    choosePlacement: (value) => {
      const next = PrintPlacementSchema.safeParse(value);
      if (next.success) {
        setPlacement(next.data);
        setSelectedKey(null);
      }
    },
    area,
    sheet,
    parts: controls,
    selected: controls.find((control) => control.selected) ?? null,
    canAdd: canAddPart(parts),
    add: (kind) => {
      setParts((held) => [...held, newPartOf(kind, placement, nextKey, held, firstFoilId)]);
      setSelectedKey(nextKey);
      setNextKey((key) => key + 1);
    },
    clubLogos,
    fonts,
    partsError: touched ? invalidParts : undefined,
    saving: creation.isPending || change.isPending,
    save,
  };
};
