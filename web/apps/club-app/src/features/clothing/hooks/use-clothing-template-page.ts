import { refusalMessageOf, refusalOf } from '@furria/api-client';
import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import type { KkImageSource } from '@furria/ui/image-source';
import { toImageSource } from '@furria/ui/image-source';
import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import { useKkNotice } from '@furria/ui/KkNotice';
import type { KkSizeOption } from '@furria/ui/KkSizePicker';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import type { KkPrintBox, KkPrintInkLayer, KkPrintRect } from '@furria/ui/print-stage-geometry';
import type { KkScreenActionBar } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import type { PrintLogoUpload } from '@/features/manage-clothing/hooks/use-print-logo-upload';
import { usePrintLogoUpload } from '@/features/manage-clothing/hooks/use-print-logo-upload';
import { svgSourceOf } from '@/features/manage-clothing/print-logo-file';
import type { PrintLogo } from '@/features/manage-clothing/print-schemas';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { formatEuroCents } from '@/lib/money';
import { parsePositiveId } from '@/lib/positive-id';
import { useDebouncedValue } from '@/lib/use-debounced-value';
import {
  useClothingArticleQuery,
  useClothingDesignQuoteQuery,
  useMyPrintLogoCreation,
  useMyPrintLogosQuery,
} from '../api';
import { chosenColourOf, chosenVariantOf, coloursOf, sizesOf } from '../article-view';
import { lineKeyOf } from '../cart';
import type { CartItem } from '../cart-schemas';
import { ADD_TO_CART_LABEL, addNoticeOf } from '../clothing-copy';
import type { ClothingLoad } from '../clothing-load';
import { clothingLoadOf, missingLoadOf } from '../clothing-load';
import { CLOTHING_CART_PATH } from '../clothing-paths';
import type { ClothingDesignData, ClothingShopTemplate } from '../design-schemas';
import { plottableTextOf } from '../plot-outline';
import type { PrintElement, PrintPlacement } from '../print-schemas';
import { newRequestKey } from '../request-key';
import { requestMyPrintLogoHiding } from '../requests';
import type { ClothingShopArticle, ClothingShopVariant } from '../schemas';
import {
  FILL_SLOTS_CONTEXT,
  LOGO_PENDING_CONTEXT,
  LOGO_PENDING_LABEL,
  LOGO_UNREADABLE_LABEL,
  logoRemoveLabelOf,
  PICK_SIZE_CONTEXT,
  printContext,
  QUOTE_FAILED_CONTEXT,
  QUOTING_CONTEXT,
} from '../template-copy';
import type { DesignInputs, PlannedLayer, SlotFills } from '../template-design';
import {
  designDataOf,
  designTextsOf,
  foilOf,
  inkLayerOf,
  isTemplateOffered,
  plannedLayersOf,
  slotFillsOf,
  slotPlansOf,
  slotTextOf,
} from '../template-design';
import { useClothingCart } from './use-clothing-cart';
import { useLogoReadings } from './use-logo-aspects';
import type { OwnLogoHide } from './use-own-logo-hide';
import { useOwnLogoHide } from './use-own-logo-hide';
import { usePlotFaces } from './use-plot-faces';

const FALLBACK_COLOUR = '#9AA0A8';
const QUOTE_DELAY_MS = 400;
const LOGO_THUMB_SIZES = '3.5rem';
const SQUARE = 1;
const NO_LOGOS: readonly PrintLogo[] = [];
const NO_FILLS: SlotFills = { texts: {}, logos: {}, foils: {} };

export interface TemplateLogoChoice {
  printLogoId: number;
  label: string;
  image: KkImageSource | null;
  pendingLabel: string | null;
  removeLabel: string | null;
}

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
  logoChoices: readonly TemplateLogoChoice[];
  logoHide: OwnLogoHide;
  foilSwatches: readonly KkSwatch[];
  foilNameOf: (plotFoilId: number) => string;
  upload: PrintLogoUpload;
  quoteRefusal: string | null;
  quoteFailed: boolean;
  quoteRetrying: boolean;
  retryQuote: () => void;
  fontsFailed: boolean;
  retryFonts: () => void;
  action: KkScreenActionBar;
  isRedo: boolean;
}

const offeredTemplatesOf = (article: ClothingShopArticle | null): ClothingShopTemplate[] =>
  article === null || article.kind !== 'sale' || !article.isPersonalisationOffered
    ? []
    : article.templates.filter((template) => isTemplateOffered(template, article.printAreas));

const cartItemOf = (article: ClothingShopArticle, variant: ClothingShopVariant): CartItem => ({
  clothingVariantId: variant.clothingVariantId,
  clothingArticleId: article.clothingArticleId,
  articleName: article.name,
  kind: article.kind,
  silhouette: article.silhouette,
  colourName: variant.colourName,
  colourHex: variant.colourHex,
  size: variant.size,
  unitPriceCents: variant.priceCents,
});

const unusableLabelOf = (logo: PrintLogo, unreadable: ReadonlySet<number>): string | null => {
  if (logo.isPending) {
    return LOGO_PENDING_LABEL;
  }

  return unreadable.has(logo.printLogoId) ? LOGO_UNREADABLE_LABEL : null;
};

const logoChoiceOf = (logo: PrintLogo, unreadable: ReadonlySet<number>): TemplateLogoChoice => ({
  printLogoId: logo.printLogoId,
  label: logo.ownerGroup?.name ?? logo.name,
  image:
    logo.svgMarkup === null
      ? toImageSource(logo.image, SQUARE, LOGO_THUMB_SIZES)
      : { src: svgSourceOf(logo.svgMarkup) },
  pendingLabel: unusableLabelOf(logo, unreadable),
  removeLabel: logo.isMine ? logoRemoveLabelOf(logo.name) : null,
});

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

const photoOf = (article: ClothingShopArticle | null, side: KkGarmentSide): KkImageSource | null =>
  toImageSource(
    side === 'front' ? (article?.frontPhoto ?? null) : (article?.backPhoto ?? null),
    SQUARE,
  );

export const useClothingTemplatePage = (
  rawArticleId: string,
  variantId: number | null,
  redoKey: string | null,
): ClothingTemplatePage => {
  const articleId = parsePositiveId(rawArticleId);
  const query = useClothingArticleQuery(articleId);
  const logosQuery = useMyPrintLogosQuery(true);
  const creation = useMyPrintLogoCreation();
  const cart = useClothingCart();
  const raiseNotice = useKkNotice();
  const navigate = useNavigate();
  const [pickedTemplate, setPickedTemplate] = useState<string | null>(null);
  const [pickedColour, setPickedColour] = useState<string | null>(null);
  const [pickedSize, setPickedSize] = useState<string | null>(null);
  const [pickedSide, setPickedSide] = useState<KkGarmentSide | null>(null);
  const [editedFills, setEditedFills] = useState<SlotFills | null>(null);
  const [uploadSlot, setUploadSlot] = useState<PrintPlacement | null>(null);

  const article = query.data ?? null;
  const redoLine =
    redoKey === null
      ? null
      : (cart.lines.find(
          (line) => line.design?.designKey === redoKey && line.clothingArticleId === articleId,
        ) ?? null);
  const redoDesign = redoLine?.design?.data ?? null;
  const variants = article?.variants ?? [];
  const presetVariantId = variantId ?? redoLine?.clothingVariantId ?? null;
  const preset = variants.find((variant) => variant.clothingVariantId === presetVariantId) ?? null;
  const colours = coloursOf(variants);
  const colourName = chosenColourOf(colours, pickedColour ?? preset?.colourName ?? null);
  const colourVariants = sizesOf(variants, colourName);
  const variant = chosenVariantOf(colourVariants, pickedSize ?? preset?.size ?? null);
  const colourHex =
    colours.find((colour) => colour.colourName === colourName)?.colourHex ?? FALLBACK_COLOUR;

  const templates = offeredTemplatesOf(article);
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
  const logos = logosQuery.data?.logos ?? NO_LOGOS;
  const foils = article?.foils ?? [];
  const prefill =
    redoDesign === null || article === null
      ? NO_FILLS
      : slotFillsOf(redoDesign, article.printAreas, {
          foilIds: new Set(foils.map((foil) => foil.plotFoilId)),
          logoIds: new Set(logos.flatMap((logo) => (logo.isPending ? [] : [logo.printLogoId]))),
        });
  const fills = editedFills ?? prefill;
  const setFills = (change: (current: SlotFills) => SlotFills): void => {
    setEditedFills((current) => change(current ?? prefill));
  };
  const logoReadings = useLogoReadings(logos);
  const logoAspects = logoReadings.aspects;
  const inputs: DesignInputs = { faces, logos, logoAspects, foils, fills };
  const planned = plannedLayersOf(plans, inputs);
  const design: ClothingDesignData | null =
    template === null ? null : designDataOf(template, planned);
  const designKey = design === null ? null : JSON.stringify(design);
  const settledKey = useDebouncedValue(designKey, QUOTE_DELAY_MS);
  const quote = useClothingDesignQuoteQuery(article?.clothingArticleId ?? 0, settledKey);
  const quoteIsCurrent =
    designKey !== null &&
    quote.data !== undefined &&
    !quote.isPlaceholderData &&
    !quote.isFetching &&
    settledKey === designKey;
  const printPriceCents = quoteIsCurrent ? (quote.data?.printPriceCents ?? null) : null;
  const side = pickedSide ?? plans[0]?.area.side ?? 'front';

  const upload = usePrintLogoUpload({
    create: (draft) => creation.mutateAsync(draft),
    discard: (printLogoId) =>
      withFreshAccessToken((accessToken) => requestMyPrintLogoHiding(printLogoId, accessToken)),
    onAdded: (printLogoId) => {
      const placement =
        uploadSlot ?? plans.find(({ slot }) => slot.element === 'logo')?.slot.placement;
      if (placement !== undefined) {
        setFills((current) => ({
          ...current,
          logos: { ...current.logos, [placement]: printLogoId },
        }));
      }
    },
  });

  const logoHide = useOwnLogoHide(logos, (printLogoId) => {
    setFills((current) => ({
      ...current,
      logos: Object.fromEntries(
        Object.entries(current.logos).filter(([, picked]) => picked !== printLogoId),
      ),
    }));
  });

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

  const toCart = (): void => {
    void navigate({ to: CLOTHING_CART_PATH });
  };

  const addToCart = (): void => {
    if (article === null || variant === null || design === null || printPriceCents === null) {
      return;
    }
    const item = {
      ...cartItemOf(article, variant),
      design: {
        designKey: newRequestKey(),
        data: design,
        printPriceCents,
        templateName: template?.name ?? null,
        texts: designTextsOf(planned),
      },
    };
    const outcome = redoLine === null ? cart.add(item, 1) : cart.replace(lineKeyOf(redoLine), item);
    raiseNotice(addNoticeOf(outcome, toCart));
    if (outcome !== 'unsaved' && outcome !== 'full') {
      toCart();
    }
  };

  const quoteRefusal = design === null ? null : refusalMessageOf(quote.error);
  const quoteFailed = design !== null && quote.isError && refusalOf(quote.error) === null;
  const isLogoPending = plans.some(
    ({ slot }) =>
      slot.element === 'logo' &&
      logos.some((logo) => logo.printLogoId === fills.logos[slot.placement] && logo.isPending),
  );
  const contextOf = (): string => {
    if (variant === null) {
      return PICK_SIZE_CONTEXT;
    }
    if (design === null) {
      return isLogoPending ? LOGO_PENDING_CONTEXT : FILL_SLOTS_CONTEXT;
    }
    if (quoteRefusal !== null || quote.isError) {
      return QUOTE_FAILED_CONTEXT;
    }

    return printPriceCents === null
      ? QUOTING_CONTEXT
      : printContext(
          formatEuroCents(printPriceCents),
          formatEuroCents(variant.priceCents + printPriceCents),
        );
  };

  const loadOf = (): ClothingLoad => {
    if (articleId === null) {
      return missingLoadOf(query);
    }
    const load = clothingLoadOf(query);
    const awaitsRedoLogos =
      redoDesign !== null && logosQuery.data === undefined && logosQuery.error === null;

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
    swatches: colours.map((colour) => ({
      id: colour.colourName,
      label: colour.colourName,
      colour: colour.colourHex,
    })),
    colourName,
    pickColour: setPickedColour,
    sizes: colourVariants.map((entry) => ({
      id: entry.size,
      label: entry.size,
      muted: entry.availability === 'notInStock',
    })),
    size: variant?.size ?? null,
    pickSize: setPickedSize,
    side,
    pickSide: setPickedSide,
    colourHex,
    photo: photoOf(article, side),
    stageAreas: stageAreasOf(planned, inputs, side),
    slots: plans.map(slotView),
    logoChoices: logos.map((logo) => logoChoiceOf(logo, logoReadings.unreadable)),
    logoHide,
    foilSwatches: foils.map((foil) => ({
      id: String(foil.plotFoilId),
      label: foil.name,
      colour: foil.colourHex,
    })),
    foilNameOf: (plotFoilId) => foils.find((foil) => foil.plotFoilId === plotFoilId)?.name ?? '',
    upload,
    quoteRefusal,
    quoteFailed,
    quoteRetrying: quote.isFetching,
    retryQuote: () => {
      void quote.refetch();
    },
    fontsFailed: plotFaces.failed,
    retryFonts: plotFaces.retry,
    action: {
      context: contextOf(),
      primary: {
        label: ADD_TO_CART_LABEL,
        icon: 'shoppingBag',
        onSelect: addToCart,
        disabled: !cart.ready || variant === null || printPriceCents === null,
      },
    },
    isRedo: redoLine !== null,
  };
};
