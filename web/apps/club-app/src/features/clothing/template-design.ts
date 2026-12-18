import type { KkPrintInkLayer } from '@furria/ui/print-stage-geometry';
import { svgSourceOf } from '@/features/print-logos/print-logo-file';
import type { PrintLogo } from '@/features/print-logos/schemas';
import type { Picture } from '@/lib/api/schemas';
import type {
  ClothingDesignData,
  ClothingDesignLayer,
  ClothingShopFoil,
  ClothingShopTemplate,
} from './design-schemas';
import { logoBoxOf } from './logo-box';
import type { PlotFaces } from './plot-faces';
import { fitText, plottableTextOf } from './plot-outline';
import type { PrintArea, PrintTemplateSlot } from './print-schemas';
import type { ClothingShopArticle } from './schemas';
import type { MmOffset, MmSize } from './slot-fit';

export interface SlotPlan {
  key: number;
  slot: PrintTemplateSlot;
  area: PrintArea;
}

export interface SlotFills {
  texts: Partial<Record<number, string>>;
  logos: Partial<Record<number, number>>;
  foils: Partial<Record<number, number>>;
  groupName: string | null;
}

export interface InkInputs {
  logos: readonly PrintLogo[];
  foils: readonly ClothingShopFoil[];
}

export interface DesignInputs extends InkInputs {
  faces: PlotFaces;
  logoAspects: ReadonlyMap<number, number>;
  fills: SlotFills;
}

export interface PlannedLayer {
  plan: SlotPlan;
  layer: ClothingDesignLayer | null;
}

const DIGITS = /\D/g;

export const slotPlansOf = (
  template: Pick<ClothingShopTemplate, 'slots'>,
  areas: readonly PrintArea[],
): SlotPlan[] =>
  template.slots.flatMap((slot, key) => {
    const area = areas.find((entry) => entry.placement === slot.placement);

    return area === undefined ? [] : [{ key, slot, area }];
  });

export const plansByAreaOf = (
  plans: readonly SlotPlan[],
): ReadonlyMap<number, readonly SlotPlan[]> => {
  const byArea = new Map<number, SlotPlan[]>();

  for (const plan of plans) {
    const held = byArea.get(plan.area.printAreaId) ?? [];
    byArea.set(plan.area.printAreaId, [...held, plan]);
  }

  return byArea;
};

export const isTemplateOffered = (
  template: ClothingShopTemplate,
  areas: readonly PrintArea[],
): boolean => slotPlansOf(template, areas).length === template.slots.length;

export const offeredTemplatesOf = (article: ClothingShopArticle | null): ClothingShopTemplate[] =>
  article === null || article.kind !== 'sale' || !article.isPersonalisationOffered
    ? []
    : article.templates.filter((template) => isTemplateOffered(template, article.printAreas));

export const slotTextOf = (slot: PrintTemplateSlot, typed: string): string => {
  const cleaned = slot.element === 'number' ? typed.replace(DIGITS, '') : typed;

  return slot.maxChars === null ? cleaned : Array.from(cleaned).slice(0, slot.maxChars).join('');
};

export interface UsableInks {
  foilIds: ReadonlySet<number>;
  logoIds: ReadonlySet<number>;
}

const kindOf = (slot: PrintTemplateSlot): ClothingDesignLayer['kind'] =>
  slot.element === 'logo' ? 'logo' : 'text';

const withLayer = (
  fills: SlotFills,
  { key, slot }: SlotPlan,
  layer: ClothingDesignLayer,
  usable: UsableInks,
): SlotFills => {
  const { plotFoilId, printLogoId, text } = layer;
  if (slot.fill === 'fixed' || layer.kind !== kindOf(slot)) {
    return fills;
  }
  const foils =
    plotFoilId === null || !usable.foilIds.has(plotFoilId)
      ? fills.foils
      : { ...fills.foils, [key]: plotFoilId };

  if (slot.fill === 'groupName') {
    return { ...fills, foils, groupName: text };
  }

  return {
    ...fills,
    foils,
    texts: text === null ? fills.texts : { ...fills.texts, [key]: text },
    logos:
      printLogoId === null || !usable.logoIds.has(printLogoId)
        ? fills.logos
        : { ...fills.logos, [key]: printLogoId },
  };
};

export const NO_FILLS: SlotFills = { texts: {}, logos: {}, foils: {}, groupName: null };

export const slotFillsOf = (
  data: ClothingDesignData,
  plans: readonly SlotPlan[],
  usable: UsableInks,
): SlotFills => {
  const byArea = plansByAreaOf(plans);

  return data.areas.reduce<SlotFills>(
    (areaFills, designArea) =>
      (byArea.get(designArea.printAreaId) ?? []).reduce<SlotFills>((fills, plan, index) => {
        const layer = designArea.layers[index];

        return layer === undefined ? fills : withLayer(fills, plan, layer, usable);
      }, areaFills),
    NO_FILLS,
  );
};

export const ownGroupNameOf = (
  chosen: string | null,
  ownGroupNames: readonly string[],
): string | null => {
  if (chosen !== null && ownGroupNames.includes(chosen)) {
    return chosen;
  }

  return ownGroupNames.length === 1 ? (ownGroupNames[0] ?? null) : null;
};

export const foilOf = ({ key, slot }: SlotPlan, fills: SlotFills): number =>
  slot.fill === 'fixed' ? slot.plotFoilId : (fills.foils[key] ?? slot.plotFoilId);

export const slotBoxOf = ({ slot, area }: SlotPlan): MmSize & MmOffset => ({
  xMm: slot.boxLeft * area.maxWidthMm,
  yMm: slot.boxTop * area.maxHeightMm,
  widthMm: slot.boxWidth * area.maxWidthMm,
  heightMm: slot.boxHeight * area.maxHeightMm,
});

const printedTextOf = ({ key, slot }: SlotPlan, inputs: DesignInputs): string => {
  switch (slot.fill) {
    case 'fixed':
      return slot.fixedText ?? '';
    case 'groupName':
      return inputs.fills.groupName ?? '';
    case 'member':
      return slotTextOf(slot, inputs.fills.texts[key] ?? '').trim();
  }
};

const textLayerOf = (plan: SlotPlan, inputs: DesignInputs): ClothingDesignLayer | null => {
  const { slot } = plan;
  const faces = slot.fontKey === null ? undefined : inputs.faces.get(slot.fontKey);
  if (faces === undefined || slot.fontKey === null) {
    return null;
  }
  const text = printedTextOf(plan, inputs);
  const box = slotBoxOf(plan);
  const fitted = fitText(faces, plottableTextOf(faces, text), box, box.heightMm);

  return fitted === null
    ? null
    : {
        kind: 'text',
        xMm: box.xMm + fitted.xMm,
        yMm: box.yMm + fitted.yMm,
        rotationDeg: 0,
        scale: 1,
        plotFoilId: foilOf(plan, inputs.fills),
        text,
        fontKey: slot.fontKey,
        pathData: fitted.pathData,
        printLogoId: null,
        boxWidthMm: null,
        boxHeightMm: null,
      };
};

const logoLayerOf = (plan: SlotPlan, inputs: DesignInputs): ClothingDesignLayer | null => {
  const { key, slot } = plan;
  const printLogoId = slot.fill === 'fixed' ? slot.fixedLogoId : inputs.fills.logos[key];
  const logo = inputs.logos.find((entry) => entry.printLogoId === printLogoId);
  const aspect = logo === undefined ? undefined : inputs.logoAspects.get(logo.printLogoId);
  const slotBox = slotBoxOf(plan);
  const box = aspect === undefined ? null : logoBoxOf(aspect, slotBox);
  if (logo === undefined || logo.isPending || box === null) {
    return null;
  }

  return {
    kind: 'logo',
    xMm: slotBox.xMm + box.xMm,
    yMm: slotBox.yMm + box.yMm,
    rotationDeg: 0,
    scale: 1,
    plotFoilId: logo.kind === 'vector' ? foilOf(plan, inputs.fills) : null,
    text: null,
    fontKey: null,
    pathData: null,
    printLogoId: logo.printLogoId,
    boxWidthMm: box.widthMm,
    boxHeightMm: box.heightMm,
  };
};

export const plannedLayersOf = (plans: readonly SlotPlan[], inputs: DesignInputs): PlannedLayer[] =>
  plans.map((plan) => ({
    plan,
    layer: plan.slot.element === 'logo' ? logoLayerOf(plan, inputs) : textLayerOf(plan, inputs),
  }));

export const designDataOf = (
  template: ClothingShopTemplate,
  planned: readonly PlannedLayer[],
): ClothingDesignData | null => {
  const layersOfArea = new Map<number, ClothingDesignLayer[]>();

  for (const { plan, layer } of planned) {
    if (layer === null) {
      return null;
    }
    const held = layersOfArea.get(plan.area.printAreaId) ?? [];
    layersOfArea.set(plan.area.printAreaId, [...held, layer]);
  }

  return planned.length === 0
    ? null
    : {
        printTemplateId: template.printTemplateId,
        areas: [...layersOfArea].map(([printAreaId, layers]) => ({ printAreaId, layers })),
      };
};

export const designTextsOf = (planned: readonly PlannedLayer[]): string[] =>
  planned.flatMap(({ plan, layer }) =>
    layer === null || layer.text === null || plan.slot.fill === 'fixed' ? [] : [layer.text],
  );

export interface LogoArtwork {
  svgMarkup: string | null;
  image: Picture | null;
}

export const logoSourceOf = (logo: LogoArtwork): string | null => {
  if (logo.svgMarkup !== null) {
    return svgSourceOf(logo.svgMarkup);
  }

  return logo.image?.mediumUrl ?? null;
};

export const inkLayerOf = (
  layer: ClothingDesignLayer,
  inputs: InkInputs,
): KkPrintInkLayer | null => {
  const colour = inputs.foils.find((foil) => foil.plotFoilId === layer.plotFoilId)?.colourHex;
  const transform = {
    xMm: layer.xMm,
    yMm: layer.yMm,
    rotationDeg: layer.rotationDeg,
    scale: layer.scale,
  };

  if (layer.kind !== 'logo') {
    return layer.pathData === null || colour === undefined
      ? null
      : { key: 'ink', kind: 'path', pathData: layer.pathData, colour, transform };
  }

  const logo = inputs.logos.find((entry) => entry.printLogoId === layer.printLogoId);
  const src = logo === undefined ? null : logoSourceOf(logo);

  return src === null
    ? null
    : {
        key: 'ink',
        kind: 'image',
        src,
        widthMm: layer.boxWidthMm ?? 0,
        heightMm: layer.boxHeightMm ?? 0,
        colour: colour ?? null,
        transform,
      };
};
