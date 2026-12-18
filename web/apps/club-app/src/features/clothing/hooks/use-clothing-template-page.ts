import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import type { KkImageSource } from '@furria/ui/image-source';
import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import type { KkSizeOption } from '@furria/ui/KkSizePicker';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import type { KkPrintBox, KkPrintInkLayer, KkPrintRect } from '@furria/ui/print-stage-geometry';
import type { KkScreenActionBar } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useEffectEvent, useState } from 'react';
import type { PrintLogoUpload } from '@/features/print-logos/hooks/use-print-logo-upload';
import type { PrintLogo } from '@/features/print-logos/schemas';
import type { ClothingLoad } from '../clothing-load';
import { clothingLoadOf, missingLoadOf } from '../clothing-load';
import { redesignTargetOf } from '../clothing-paths';
import type { DesignLogoChoice } from '../design-garment';
import { foilNameOf, foilSwatchesOf, garmentPhotoOf } from '../design-garment';
import { restoreLossesOf } from '../design-restore';
import type { ClothingDesignData } from '../design-schemas';
import { plottableTextOf } from '../plot-outline';
import type { PrintElement } from '../print-schemas';
import type { ClothingShopArticle } from '../schemas';
import { FILL_SLOTS_CONTEXT, LOGO_PENDING_CONTEXT, NO_GROUP_CONTEXT } from '../template-copy';
import type { DesignInputs, PlannedLayer, SlotFills, SlotPlan } from '../template-design';
import {
  designDataOf,
  designTextsOf,
  foilOf,
  inkLayerOf,
  NO_FILLS,
  offeredTemplatesOf,
  ownGroupNameOf,
  plannedLayersOf,
  plansByAreaOf,
  slotFillsOf,
  slotPlansOf,
  slotTextOf,
} from '../template-design';
import { useClothingCart } from './use-clothing-cart';
import { useDesignCheckout } from './use-design-checkout';
import { useDesignGarment } from './use-design-garment';
import { useDesignLogos } from './use-design-logos';
import { useLogoReadings } from './use-logo-aspects';
import type { OwnLogoHide } from './use-own-logo-hide';
import { usePlotFaces } from './use-plot-faces';
import { useRestoreNotice } from './use-restore-notice';

const NO_LOGOS: readonly PrintLogo[] = [];

export interface TemplateGroupChoice {
  choices: readonly KkChoiceChip[];
  value: string | null;
  pick: (groupName: string) => void;
}

export interface TemplateSlotView {
  key: number;
  element: PrintElement;
  group: TemplateGroupChoice | null;
  areaName: string;
  side: KkGarmentSide;
  text: string;
  maxChars: number | null;
  setText: (text: string) => void;
  printLogoId: number | null;
  pickLogo: (printLogoId: number) => void;
  upload: () => void;
  foilId: number;
  needsFoil: boolean;
  pickFoil: (plotFoilId: string) => void;
}

export interface TemplateStageArea {
  printAreaId: number;
  name: string;
  rect: KkPrintRect;
  printBox: KkPrintBox;
  ink: readonly KkPrintInkLayer[];
}

export interface ClothingTemplatePage {
  load: ClothingLoad;
  article: ClothingShopArticle | null;
  templateChoices: readonly KkChoiceChip[];
  templateId: string | null;
  pickTemplate: (id: string) => void;
  swatches: readonly KkSwatch[];
  colourName: string | null;
  pickColour: (colourName: string) => void;
  sizes: readonly KkSizeOption[];
  size: string | null;
  pickSize: (size: string) => void;
  side: KkGarmentSide;
  pickSide: (side: KkGarmentSide) => void;
  colourHex: string;
  photo: KkImageSource | null;
  stageAreas: readonly TemplateStageArea[];
  slots: readonly TemplateSlotView[];
  logoChoices: readonly DesignLogoChoice[];
  logoHide: OwnLogoHide;
  foilSwatches: readonly KkSwatch[];
  foilNameOf: (plotFoilId: number) => string;
  upload: PrintLogoUpload;
  restoreNotice: string | null;
  dismissRestoreNotice: () => void;
  quoteRefusal: string | null;
  quoteFailed: boolean;
  quoteRetrying: boolean;
  retryQuote: () => void;
  fontsFailed: boolean;
  retryFonts: () => void;
  action: KkScreenActionBar;
  isRedo: boolean;
}

const stageAreasOf = (
  plans: readonly SlotPlan[],
  planned: readonly PlannedLayer[],
  inputs: DesignInputs,
  side: KkGarmentSide,
): TemplateStageArea[] =>
  [...plansByAreaOf(plans).values()].flatMap((areaPlans) => {
    const area = areaPlans[0]?.area;
    if (area === undefined || area.side !== side) {
      return [];
    }

    return [
      {
        printAreaId: area.printAreaId,
        name: area.name,
        rect: {
          left: area.rectLeft,
          top: area.rectTop,
          width: area.rectWidth,
          height: area.rectHeight,
        },
        printBox: { maxWidthMm: area.maxWidthMm, maxHeightMm: area.maxHeightMm },
        ink: planned.flatMap(({ plan, layer }) => {
          const ink =
            layer === null || plan.area.printAreaId !== area.printAreaId
              ? null
              : inkLayerOf(layer, inputs);

          return ink === null ? [] : [{ ...ink, key: `part-${plan.key}` }];
        }),
      },
    ];
  });

export const useClothingTemplatePage = (
  rawArticleId: string,
  variantId: number | null,
  redoKey: string | null,
): ClothingTemplatePage => {
  const cart = useClothingCart();
  const garment = useDesignGarment(rawArticleId, variantId, redoKey, cart);
  const { article, redoLine, redoDesign, variant } = garment;
  const [pickedTemplate, setPickedTemplate] = useState<string | null>(null);
  const [pickedSide, setPickedSide] = useState<KkGarmentSide | null>(null);
  const [editedFills, setEditedFills] = useState<SlotFills | null>(null);
  const [uploadSlot, setUploadSlot] = useState<number | null>(null);

  const templates = offeredTemplatesOf(article);
  const navigate = useNavigate();
  const leavesTemplate =
    redoLine !== null &&
    redoDesign !== null &&
    article !== null &&
    !templates.some((entry) => entry.printTemplateId === redoDesign.printTemplateId);
  const leaveForFreeDesign = useEffectEvent((): void => {
    const target = redoLine === null ? null : redesignTargetOf(redoLine, 'free');
    if (target !== null) {
      void navigate({ ...target, replace: true });
    }
  });
  useEffect(() => {
    if (leavesTemplate) {
      leaveForFreeDesign();
    }
  }, [leavesTemplate]);
  const template =
    templates.find(
      (entry) =>
        String(entry.printTemplateId) ===
        (pickedTemplate ?? String(redoDesign?.printTemplateId ?? '')),
    ) ??
    templates[0] ??
    null;
  const plans =
    template === null || article === null ? [] : slotPlansOf(template, article.printAreas);
  const fonts = plans.flatMap(({ slot }) => (slot.fontKey === null ? [] : [slot.fontKey]));
  const plotFaces = usePlotFaces(fonts);
  const faces = plotFaces.faces;
  const foils = article?.foils ?? [];

  const setFills = (change: (current: SlotFills) => SlotFills): void => {
    setEditedFills((current) => change(current ?? prefill));
  };

  const designLogos = useDesignLogos({
    onAdded: (printLogoId) => {
      const key =
        uploadSlot ??
        plans.find(({ slot }) => slot.element === 'logo' && slot.fill === 'member')?.key;
      setUploadSlot(null);
      if (key !== undefined) {
        setFills((current) => ({
          ...current,
          logos: { ...current.logos, [key]: printLogoId },
        }));
      }
    },
    onHidden: (printLogoId) => {
      setFills((current) => ({
        ...current,
        logos: Object.fromEntries(
          Object.entries(current.logos).filter(([, picked]) => picked !== printLogoId),
        ),
      }));
    },
  });
  const { logos, upload } = designLogos;
  const prefill =
    redoDesign === null || article === null
      ? NO_FILLS
      : slotFillsOf(redoDesign, plans, {
          foilIds: new Set(foils.map((foil) => foil.plotFoilId)),
          logoIds: designLogos.usableIds,
        });
  const fixedLogos = article?.fixedLogos ?? NO_LOGOS;
  const fixedReadings = useLogoReadings(fixedLogos);
  const ownGroupNames = (article?.ownGroups ?? []).map((group) => group.name);
  const heldFills = editedFills ?? prefill;
  const fills: SlotFills = {
    ...heldFills,
    groupName: ownGroupNameOf(heldFills.groupName, ownGroupNames),
  };
  const settledLosses =
    redoDesign === null ||
    article === null ||
    leavesTemplate ||
    !designLogos.isSettled ||
    !designLogos.isRead
      ? null
      : restoreLossesOf(redoDesign, {
          areaIds: new Set(article.printAreas.map((area) => area.printAreaId)),
          foilIds: new Set(foils.map((foil) => foil.plotFoilId)),
          logoIds: new Set([
            ...designLogos.usableIds,
            ...fixedLogos.map((logo) => logo.printLogoId),
          ]),
          logosFailed: designLogos.isFailed,
        });
  const restoreNotice = useRestoreNotice(
    settledLosses,
    designLogos.isFailed ? 'logosFailed' : 'logosRead',
  );
  const inputs: DesignInputs = {
    faces,
    logos: [...logos, ...fixedLogos],
    logoAspects: new Map([...designLogos.aspects, ...fixedReadings.aspects]),
    foils,
    fills,
  };
  const planned = plannedLayersOf(plans, inputs);
  const design: ClothingDesignData | null =
    template === null ? null : designDataOf(template, planned);
  const side = pickedSide ?? plans[0]?.area.side ?? 'front';

  const groupChoice: TemplateGroupChoice = {
    choices: ownGroupNames.map((name) => ({ id: name, label: name })),
    value: fills.groupName,
    pick: (groupName) => {
      setFills((current) => ({ ...current, groupName }));
    },
  };

  const slotView = (plan: SlotPlan): TemplateSlotView => {
    const { key, slot, area } = plan;
    const logo = logos.find((entry) => entry.printLogoId === fills.logos[key]);
    const slotFaces = slot.fontKey === null ? undefined : faces.get(slot.fontKey);
    const enteredTextOf = (typed: string): string =>
      slotTextOf(slot, slotFaces === undefined ? typed : plottableTextOf(slotFaces, typed));

    return {
      key,
      element: slot.element,
      group: slot.fill === 'groupName' ? groupChoice : null,
      areaName: area.name,
      side: area.side,
      text: enteredTextOf(fills.texts[key] ?? ''),
      maxChars: slot.maxChars,
      setText: (typed) => {
        setFills((current) => ({
          ...current,
          texts: { ...current.texts, [key]: enteredTextOf(typed) },
        }));
        setPickedSide(area.side);
      },
      printLogoId: fills.logos[key] ?? null,
      pickLogo: (printLogoId) => {
        setFills((current) => ({
          ...current,
          logos: { ...current.logos, [key]: printLogoId },
        }));
        setPickedSide(area.side);
      },
      upload: () => {
        setUploadSlot(key);
        upload.chooseFile();
      },
      foilId: foilOf(plan, fills),
      needsFoil: slot.element !== 'logo' || logo?.kind !== 'raster',
      pickFoil: (plotFoilId) => {
        setFills((current) => ({
          ...current,
          foils: { ...current.foils, [key]: Number(plotFoilId) },
        }));
        setPickedSide(area.side);
      },
    };
  };

  const isLogoPending = plans.some(({ key }) =>
    logos.some((logo) => logo.printLogoId === fills.logos[key] && logo.isPending),
  );
  const lacksGroup =
    ownGroupNames.length === 0 && plans.some(({ slot }) => slot.fill === 'groupName');
  const blockedContextOf = (): string | null => {
    if (design !== null) {
      return null;
    }
    if (lacksGroup) {
      return NO_GROUP_CONTEXT;
    }

    return isLogoPending ? LOGO_PENDING_CONTEXT : FILL_SLOTS_CONTEXT;
  };
  const checkout = useDesignCheckout({
    article,
    variant,
    design,
    blockedContext: blockedContextOf(),
    templateName: template?.name ?? null,
    texts: () => designTextsOf(planned),
    redoLine,
    cart,
  });

  const loadOf = (): ClothingLoad => {
    if (garment.articleId === null) {
      return missingLoadOf(garment.query);
    }
    const load = clothingLoadOf(garment.query);
    const awaitsRedoLogos = redoDesign !== null && (!designLogos.isSettled || leavesTemplate);

    return load.state === 'ready' && awaitsRedoLogos ? { ...load, state: 'loading' } : load;
  };

  return {
    load: loadOf(),
    article,
    templateChoices: templates.map((entry) => ({
      id: String(entry.printTemplateId),
      label: entry.name,
    })),
    templateId: template === null ? null : String(template.printTemplateId),
    pickTemplate: (id) => {
      setPickedTemplate(id);
      setPickedSide(null);
    },
    swatches: garment.swatches,
    colourName: garment.colourName,
    pickColour: garment.pickColour,
    sizes: garment.sizes,
    size: garment.size,
    pickSize: garment.pickSize,
    side,
    pickSide: setPickedSide,
    colourHex: garment.colourHex,
    photo: garmentPhotoOf(article, side),
    stageAreas: stageAreasOf(plans, planned, inputs, side),
    slots: plans.filter(({ slot }) => slot.fill !== 'fixed').map(slotView),
    logoChoices: designLogos.choicesOf(true),
    logoHide: designLogos.logoHide,
    foilSwatches: foilSwatchesOf(foils),
    foilNameOf: (plotFoilId) => foilNameOf(foils, plotFoilId),
    upload,
    restoreNotice: restoreNotice.notice,
    dismissRestoreNotice: restoreNotice.dismiss,
    quoteRefusal: checkout.quoteRefusal,
    quoteFailed: checkout.quoteFailed,
    quoteRetrying: checkout.quoteRetrying,
    retryQuote: checkout.retryQuote,
    fontsFailed: plotFaces.failed,
    retryFonts: plotFaces.retry,
    action: checkout.action,
    isRedo: redoLine !== null,
  };
};
