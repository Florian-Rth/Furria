import type { KkPrintInkLayer } from '@furria/ui/print-stage-geometry';
import { svgSourceOf } from '@/features/print-logos/print-logo-file';
import type { PrintLogo } from '@/features/print-logos/schemas';
import type { Picture } from '@/lib/api/schemas';
import type {
  ClothingDesignData,
  ClothingDesignLayer,
  ClothingShopFoil,
  ClothingShopTemplate,
  ClothingShopTemplateSlot,
} from './design-schemas';
import { logoBoxOf } from './logo-box';
import type { PlotFaces } from './plot-faces';
import { fitText, plottableTextOf } from './plot-outline';
import type { PrintArea, PrintPlacement } from './print-schemas';
import type { ClothingShopArticle } from './schemas';

export interface SlotPlan {
  slot: ClothingShopTemplateSlot;
  area: PrintArea;
}

export interface SlotFills {
  texts: Partial<Record<PrintPlacement, string>>;
  logos: Partial<Record<PrintPlacement, number>>;
  foils: Partial<Record<PrintPlacement, number>>;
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
  template: ClothingShopTemplate,
  areas: readonly PrintArea[],
): SlotPlan[] =>
  template.slots.flatMap((slot) => {
    const area = areas.find((entry) => entry.placement === slot.placement);

    return area === undefined ? [] : [{ slot, area }];
  });

export const isTemplateOffered = (
  template: ClothingShopTemplate,
  areas: readonly PrintArea[],
): boolean => slotPlansOf(template, areas).length === template.slots.length;

export const offeredTemplatesOf = (article: ClothingShopArticle | null): ClothingShopTemplate[] =>
  article === null || article.kind !== 'sale' || !article.isPersonalisationOffered
    ? []
    : article.templates.filter((template) => isTemplateOffered(template, article.printAreas));

export const slotTextOf = (slot: ClothingShopTemplateSlot, typed: string): string => {
  const cleaned = slot.element === 'number' ? typed.replace(DIGITS, '') : typed;

  return slot.maxChars === null ? cleaned : Array.from(cleaned).slice(0, slot.maxChars).join('');
};

export interface UsableInks {
  foilIds: ReadonlySet<number>;
  logoIds: ReadonlySet<number>;
}

export const slotFillsOf = (
  data: ClothingDesignData,
  areas: readonly PrintArea[],
  usable: UsableInks,
): SlotFills =>
  data.areas.reduce<SlotFills>(
    (fills, designArea) => {
      const placement = areas.find(
        (area) => area.printAreaId === designArea.printAreaId,
      )?.placement;
      const [layer] = designArea.layers;
      if (placement === undefined || layer === undefined) {
        return fills;
      }
      const { plotFoilId, printLogoId, text } = layer;

      return {
        texts: text === null ? fills.texts : { ...fills.texts, [placement]: text },
        logos:
          printLogoId === null || !usable.logoIds.has(printLogoId)
            ? fills.logos
            : { ...fills.logos, [placement]: printLogoId },
        foils:
          plotFoilId === null || !usable.foilIds.has(plotFoilId)
            ? fills.foils
            : { ...fills.foils, [placement]: plotFoilId },
      };
    },
    { texts: {}, logos: {}, foils: {} },
  );

export const foilOf = (slot: ClothingShopTemplateSlot, fills: SlotFills): number =>
  fills.foils[slot.placement] ?? slot.plotFoilId;

const textLayerOf = (plan: SlotPlan, inputs: DesignInputs): ClothingDesignLayer | null => {
  const { slot, area } = plan;
  const faces = slot.fontKey === null ? undefined : inputs.faces.get(slot.fontKey);
  if (faces === undefined || slot.fontKey === null) {
    return null;
  }
  const typed = plottableTextOf(faces, inputs.fills.texts[slot.placement] ?? '');
  const text = slotTextOf(slot, typed).trim();
  if (text === '') {
    return null;
  }

  const fitted = fitText(
    faces,
    text,
    { widthMm: area.maxWidthMm, heightMm: area.maxHeightMm },
    slot.textHeightMm,
  );

  return fitted === null
    ? null
    : {
        kind: 'text',
        xMm: fitted.xMm,
        yMm: fitted.yMm,
        rotationDeg: 0,
        scale: 1,
        plotFoilId: foilOf(slot, inputs.fills),
        text,
        fontKey: slot.fontKey,
        pathData: fitted.pathData,
        printLogoId: null,
        boxWidthMm: null,
        boxHeightMm: null,
      };
};

const logoLayerOf = (plan: SlotPlan, inputs: DesignInputs): ClothingDesignLayer | null => {
  const { slot, area } = plan;
  const printLogoId = inputs.fills.logos[slot.placement];
  const logo = inputs.logos.find((entry) => entry.printLogoId === printLogoId);
  const aspect = logo === undefined ? undefined : inputs.logoAspects.get(logo.printLogoId);
  const box =
    aspect === undefined
      ? null
      : logoBoxOf(aspect, { widthMm: area.maxWidthMm, heightMm: area.maxHeightMm });
  if (logo === undefined || logo.isPending || box === null) {
    return null;
  }

  return {
    kind: 'logo',
    xMm: box.xMm,
    yMm: box.yMm,
    rotationDeg: 0,
    scale: 1,
    plotFoilId: logo.kind === 'vector' ? foilOf(slot, inputs.fills) : null,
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
  const areas = planned.flatMap(({ plan, layer }) =>
    layer === null ? [] : [{ printAreaId: plan.area.printAreaId, layers: [layer] }],
  );

  return planned.length === 0 || areas.length !== planned.length
    ? null
    : { printTemplateId: template.printTemplateId, areas };
};

export const designTextsOf = (planned: readonly PlannedLayer[]): string[] =>
  planned.flatMap(({ layer }) => (layer === null || layer.text === null ? [] : [layer.text]));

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
