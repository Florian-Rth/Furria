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
import type { ClothingLoad } from '../clothing-load';
import { clothingLoadOf, missingLoadOf } from '../clothing-load';
import { redesignTargetOf } from '../clothing-paths';
import type { DesignLogoChoice } from '../design-garment';
import { foilNameOf, foilSwatchesOf, garmentPhotoOf } from '../design-garment';
import { restoreLossesOf } from '../design-restore';
import type { ClothingDesignData } from '../design-schemas';
import { plottableTextOf } from '../plot-outline';
import type { PrintElement, PrintPlacement } from '../print-schemas';
import type { ClothingShopArticle } from '../schemas';
import { FILL_SLOTS_CONTEXT, LOGO_PENDING_CONTEXT } from '../template-copy';
import type { DesignInputs, PlannedLayer, SlotFills } from '../template-design';
import {
  designDataOf,
  designTextsOf,
  foilOf,
  inkLayerOf,
  offeredTemplatesOf,
  plannedLayersOf,
  slotFillsOf,
  slotPlansOf,
  slotTextOf,
} from '../template-design';
import { useClothingCart } from './use-clothing-cart';
import { useDesignCheckout } from './use-design-checkout';
import { useDesignGarment } from './use-design-garment';
import { useDesignLogos } from './use-design-logos';
import type { OwnLogoHide } from './use-own-logo-hide';
import { usePlotFaces } from './use-plot-faces';
import { useRestoreNotice } from './use-restore-notice';

const NO_FILLS: SlotFills = { texts: {}, logos: {}, foils: {} };

export interface TemplateSlotView {
  placement: PrintPlacement;
  element: PrintElement;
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
  planned: readonly PlannedLayer[],
  inputs: DesignInputs,
  side: KkGarmentSide,
): TemplateStageArea[] =>
  planned
    .filter(({ plan }) => plan.area.side === side)
    .map(({ plan, layer }) => {
      const { area } = plan;
      const ink = layer === null ? null : inkLayerOf(layer, inputs);

      return {
        printAreaId: area.printAreaId,
        name: area.name,
        rect: {
          left: area.rectLeft,
          top: area.rectTop,
          width: area.rectWidth,
          height: area.rectHeight,
        },
        printBox: { maxWidthMm: area.maxWidthMm, maxHeightMm: area.maxHeightMm },
        ink: ink === null ? [] : [ink],
      };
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
  const [uploadSlot, setUploadSlot] = useState<PrintPlacement | null>(null);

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
      const placement =
        uploadSlot ?? plans.find(({ slot }) => slot.element === 'logo')?.slot.placement;
      setUploadSlot(null);
      if (placement !== undefined) {
        setFills((current) => ({
          ...current,
          logos: { ...current.logos, [placement]: printLogoId },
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
      : slotFillsOf(redoDesign, article.printAreas, {
          foilIds: new Set(foils.map((foil) => foil.plotFoilId)),
          logoIds: designLogos.usableIds,
        });
  const fills = editedFills ?? prefill;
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
          logoIds: designLogos.usableIds,
          logosFailed: designLogos.isFailed,
        });
  const restoreNotice = useRestoreNotice(
    settledLosses,
    designLogos.isFailed ? 'logosFailed' : 'logosRead',
  );
  const inputs: DesignInputs = { faces, logos, logoAspects: designLogos.aspects, foils, fills };
  const planned = plannedLayersOf(plans, inputs);
  const design: ClothingDesignData | null =
    template === null ? null : designDataOf(template, planned);
  const side = pickedSide ?? plans[0]?.area.side ?? 'front';

  const slotView = ({ slot, area }: (typeof plans)[number]): TemplateSlotView => {
    const placement = slot.placement;
    const logo = logos.find((entry) => entry.printLogoId === fills.logos[placement]);
    const slotFaces = slot.fontKey === null ? undefined : faces.get(slot.fontKey);
    const enteredTextOf = (typed: string): string =>
      slotTextOf(slot, slotFaces === undefined ? typed : plottableTextOf(slotFaces, typed));

    return {
      placement,
      element: slot.element,
      areaName: area.name,
      side: area.side,
      text: enteredTextOf(fills.texts[placement] ?? ''),
      maxChars: slot.maxChars,
      setText: (typed) => {
        setFills((current) => ({
          ...current,
          texts: { ...current.texts, [placement]: enteredTextOf(typed) },
        }));
        setPickedSide(area.side);
      },
      printLogoId: fills.logos[placement] ?? null,
      pickLogo: (printLogoId) => {
        setFills((current) => ({
          ...current,
          logos: { ...current.logos, [placement]: printLogoId },
        }));
        setPickedSide(area.side);
      },
      upload: () => {
        setUploadSlot(placement);
        upload.chooseFile();
      },
      foilId: foilOf(slot, fills),
      needsFoil: slot.element !== 'logo' || logo?.kind !== 'raster',
      pickFoil: (plotFoilId) => {
        setFills((current) => ({
          ...current,
          foils: { ...current.foils, [placement]: Number(plotFoilId) },
        }));
        setPickedSide(area.side);
      },
    };
  };

  const isLogoPending = plans.some(
    ({ slot }) =>
      slot.element === 'logo' &&
      logos.some((logo) => logo.printLogoId === fills.logos[slot.placement] && logo.isPending),
  );
  const blockedContext =
    design !== null ? null : isLogoPending ? LOGO_PENDING_CONTEXT : FILL_SLOTS_CONTEXT;
  const checkout = useDesignCheckout({
    article,
    variant,
    design,
    blockedContext,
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
    stageAreas: stageAreasOf(planned, inputs, side),
    slots: plans.map(slotView),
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
