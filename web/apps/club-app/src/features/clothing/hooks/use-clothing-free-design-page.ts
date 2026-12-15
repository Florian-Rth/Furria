import { refusalMessageOf, refusalOf } from '@furria/api-client';
import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import type { KkImageSource } from '@furria/ui/image-source';
import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import { useKkNotice } from '@furria/ui/KkNotice';
import type { KkSizeOption } from '@furria/ui/KkSizePicker';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import type { KkPrintInkLayer } from '@furria/ui/print-stage-geometry';
import type { KkScreenActionBar } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { usePlanTouchMode } from '@/features/hall-plan/use-plan-touch-mode';
import type { PrintLogoUpload } from '@/features/manage-clothing/hooks/use-print-logo-upload';
import { usePrintLogoUpload } from '@/features/manage-clothing/hooks/use-print-logo-upload';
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
import { ADD_TO_CART_LABEL, addNoticeOf } from '../clothing-copy';
import type { ClothingLoad } from '../clothing-load';
import { clothingLoadOf, missingLoadOf } from '../clothing-load';
import { CLOTHING_CART_PATH } from '../clothing-paths';
import type { ClothingDesignData, ClothingDesignLayer } from '../design-schemas';
import type { FreeDesign, FreeLayer, FreeShape, RestackDirection } from '../free-design';
import {
  designTextsOfFree,
  freeDesignDataOf,
  layersInArea,
  MAX_LAYER_TEXT_CHARS,
  MAX_LAYERS_PER_AREA,
  placementOfWire,
  spanOf,
} from '../free-design';
import {
  DEFAULT_TEXT,
  EMPTY_TEXT_CONTEXT,
  LOGO_NEEDS_FOIL_LABEL,
  START_DESIGN_CONTEXT,
} from '../free-design-copy';
import type { FreeAreaView, FreeLogoChoice } from '../free-design-view';
import {
  areaViewOf,
  contrastingFoilOf,
  freeCartItemOf,
  freeInkOf,
  freeLogoChoiceOf,
  layerNameOf,
  photoOfSide,
} from '../free-design-view';
import { FREE_SHAPES, shapeOutlineOf } from '../free-shapes';
import { PLOT_FONT_LABELS, PLOT_FONTS } from '../plot-fonts';
import { outlineText, plottableTextOf } from '../plot-outline';
import type { PlotFont } from '../print-schemas';
import { newRequestKey } from '../request-key';
import { requestMyPrintLogoHiding } from '../requests';
import type { ClothingShopArticle } from '../schemas';
import {
  LOGO_PENDING_CONTEXT,
  LOGO_PENDING_LABEL,
  LOGO_UNREADABLE_LABEL,
  logoRemoveLabelOf,
  PICK_SIZE_CONTEXT,
  printContext,
  QUOTE_FAILED_CONTEXT,
  QUOTING_CONTEXT,
} from '../template-copy';
import { useClothingCart } from './use-clothing-cart';
import type { FreeDesignCanvas } from './use-free-design-canvas';
import { useFreeDesignCanvas } from './use-free-design-canvas';
import type { FreeDesignEditor, NewFreeLayer } from './use-free-design-editor';
import { useFreeDesignEditor } from './use-free-design-editor';
import { useLogoReadings } from './use-logo-aspects';
import type { OwnLogoHide } from './use-own-logo-hide';
import { useOwnLogoHide } from './use-own-logo-hide';
import { usePlotFaces } from './use-plot-faces';

const FALLBACK_COLOUR = '#9AA0A8';
const QUOTE_DELAY_MS = 400;
const NO_LOGOS: readonly PrintLogo[] = [];
const TEXT_EM_MM = 100;
const TEXT_HEIGHT_SHARE = 0.25;
const TEXT_HEIGHT_MAX_MM = 60;
const TEXT_WIDTH_SHARE = 0.8;
const LOGO_SIDE_MM = 100;
const LOGO_SHARE = 0.6;
const SHAPE_SHARE = 0.4;
const DEFAULT_FONT: PlotFont = 'block';
const SCALE_STEP = 1.1;
const TURN_STEP_DEG = 15;
const SIDES: readonly KkGarmentSide[] = ['front', 'back'];

export type FreePanel = 'logo' | 'shape' | 'layers' | 'layer' | 'garment';

export interface FreeLayerRow {
  id: string;
  kind: FreeLayer['kind'];
  name: string;
  areaName: string;
  selected: boolean;
  canRaise: boolean;
  canLower: boolean;
}

export interface FreeStageArea {
  view: FreeAreaView;
  focused: boolean;
  ink: readonly KkPrintInkLayer[];
  layers: readonly FreeLayer[];
}

export interface ClothingFreeDesignPage {
  load: ClothingLoad;
  article: ClothingShopArticle | null;
  isTouch: boolean;
  hasSideSheet: boolean;
  editor: FreeDesignEditor;
  canvas: FreeDesignCanvas;
  side: KkGarmentSide;
  sides: readonly KkGarmentSide[];
  pickSide: (side: KkGarmentSide) => void;
  areaChoices: readonly KkChoiceChip[];
  focusAreaId: string | null;
  pickArea: (id: string) => void;
  colourHex: string;
  photo: KkImageSource | null;
  stageAreas: readonly FreeStageArea[];
  panel: FreePanel | null;
  openPanel: (panel: FreePanel | null) => void;
  canAddInk: boolean;
  canAddLogo: boolean;
  canAddShape: boolean;
  addText: () => void;
  addShape: (shape: FreeShape) => void;
  addLogo: (printLogoId: number) => void;
  setText: (text: string) => void;
  setFont: (font: string) => void;
  setFoil: (plotFoilId: string) => void;
  scaleBy: (direction: 1 | -1) => void;
  turnBy: (direction: 1 | -1) => void;
  removeSelected: () => void;
  restack: (id: string, direction: RestackDirection) => void;
  remove: (id: string) => void;
  selectLayer: (id: string) => void;
  layerRows: readonly FreeLayerRow[];
  selectedHeightMm: number | null;
  selectedNeedsFoil: boolean;
  fontChoices: readonly KkChoiceChip[];
  foilSwatches: readonly KkSwatch[];
  foilNameOf: (plotFoilId: number | null) => string;
  logoChoices: readonly FreeLogoChoice[];
  logoHide: OwnLogoHide;
  upload: PrintLogoUpload;
  swatches: readonly KkSwatch[];
  colourName: string | null;
  pickColour: (colourName: string) => void;
  sizes: readonly KkSizeOption[];
  size: string | null;
  pickSize: (size: string) => void;
  garmentLabel: string;
  quoteRefusal: string | null;
  quoteFailed: boolean;
  quoteRetrying: boolean;
  retryQuote: () => void;
  fontsFailed: boolean;
  retryFonts: () => void;
  action: KkScreenActionBar;
  isRedo: boolean;
}

const offersFreeDesign = (article: ClothingShopArticle | null): boolean =>
  article !== null &&
  article.kind === 'sale' &&
  article.isPersonalisationOffered &&
  article.printAreas.length > 0;

export const useClothingFreeDesignPage = (
  rawArticleId: string,
  variantId: number | null,
  redoKey: string | null,
): ClothingFreeDesignPage => {
  const articleId = parsePositiveId(rawArticleId);
  const query = useClothingArticleQuery(articleId);
  const logosQuery = useMyPrintLogosQuery(true);
  const creation = useMyPrintLogoCreation();
  const cart = useClothingCart();
  const raiseNotice = useKkNotice();
  const navigate = useNavigate();
  const touchMode = usePlanTouchMode();
  const plotFaces = usePlotFaces(PLOT_FONTS);
  const [pickedColour, setPickedColour] = useState<string | null>(null);
  const [pickedSize, setPickedSize] = useState<string | null>(null);
  const [pickedSide, setPickedSide] = useState<KkGarmentSide | null>(null);
  const [pickedArea, setPickedArea] = useState<number | null>(null);
  const [panel, setPanel] = useState<FreePanel | null>(null);
  const [waitingLogo, setWaitingLogo] = useState<number | null>(null);
  const [isRestored, setRestored] = useState(false);

  const article = query.data ?? null;
  const offered = offersFreeDesign(article);
  const printAreas = offered && article !== null ? article.printAreas : [];
  const areaViews = printAreas.map(areaViewOf);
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
  const logos = logosQuery.data?.logos ?? NO_LOGOS;
  const foils = article?.foils ?? [];
  const defaultFoil = contrastingFoilOf(foils, colourHex);
  const logoReadings = useLogoReadings(logos);
  const logoAspects = logoReadings.aspects;
  const editor = useFreeDesignEditor(printAreas);
  const { design, selected } = editor;

  const sides = SIDES.filter((entry) => printAreas.some((area) => area.side === entry));
  const side = pickedSide ?? sides[0] ?? 'front';
  const sideViews = areaViews.filter((view) => view.area.side === side);
  const focus =
    sideViews.find((view) => view.area.printAreaId === pickedArea) ?? sideViews[0] ?? null;
  const focusArea = (printAreaId: number): void => {
    setPickedArea(printAreaId);
  };
  const canvas = useFreeDesignCanvas({
    editor,
    areas: sideViews,
    focus,
    focusArea,
    isTouch: touchMode.isTouch,
  });
  const focusLayers = focus === null ? [] : layersInArea(design.layers, focus.area.printAreaId);
  const hasRoom = focus !== null && focusLayers.length < MAX_LAYERS_PER_AREA;

  const facesOf = (font: PlotFont) => plotFaces.faces.get(font);

  const add = (layer: NewFreeLayer): void => {
    editor.add(layer);
  };

  const fitScaleOf = (widthMm: number, heightMm: number, share: number): number =>
    focus === null
      ? 1
      : Math.min(
          (focus.area.maxWidthMm * share) / widthMm,
          (focus.area.maxHeightMm * share) / heightMm,
        );

  const logoLayerOf = (printLogoId: number): NewFreeLayer | null => {
    const logo = logos.find((entry) => entry.printLogoId === printLogoId);
    const aspect = logoAspects.get(printLogoId);
    if (
      logo === undefined ||
      logo.isPending ||
      aspect === undefined ||
      focus === null ||
      (logo.kind === 'vector' && defaultFoil === null)
    ) {
      return null;
    }
    const widthMm = aspect >= 1 ? LOGO_SIDE_MM : LOGO_SIDE_MM * aspect;
    const heightMm = widthMm / aspect;

    return {
      kind: 'logo',
      printLogoId,
      printAreaId: focus.area.printAreaId,
      cxMm: focus.area.maxWidthMm / 2,
      cyMm: focus.area.maxHeightMm / 2,
      rotationDeg: 0,
      scale: fitScaleOf(widthMm, heightMm, LOGO_SHARE),
      widthMm,
      heightMm,
      plotFoilId: logo.kind === 'vector' ? defaultFoil : null,
    };
  };

  const placeLogo = (printLogoId: number): boolean => {
    const layer = logoLayerOf(printLogoId);
    if (layer === null || !hasRoom) {
      return false;
    }
    add(layer);
    return true;
  };

  const waitingFor = logos.find((logo) => logo.printLogoId === waitingLogo) ?? null;
  const waitingIsStuck =
    waitingFor !== null &&
    (logoReadings.unreadable.has(waitingFor.printLogoId) ||
      (waitingFor.kind === 'vector' && defaultFoil === null));
  if (waitingLogo !== null && (waitingIsStuck || logoLayerOf(waitingLogo) !== null)) {
    setWaitingLogo(null);
    if (!(waitingIsStuck || placeLogo(waitingLogo))) {
      setPanel('logo');
    }
  }

  const upload = usePrintLogoUpload({
    create: (draft) => creation.mutateAsync(draft),
    discard: (printLogoId) =>
      withFreshAccessToken((accessToken) => requestMyPrintLogoHiding(printLogoId, accessToken)),
    onAdded: (printLogoId) => {
      setWaitingLogo(printLogoId);
      setPanel(null);
    },
  });

  const logoHide = useOwnLogoHide(logos, (printLogoId) => {
    editor.removeWhere((layer) => layer.kind === 'logo' && layer.printLogoId === printLogoId);
  });

  const outlineOf = (font: PlotFont, text: string) => {
    const faces = facesOf(font);
    if (faces === undefined) {
      return null;
    }
    const plottable = plottableTextOf(faces, text);

    return { text: plottable, outline: outlineText(faces, plottable, TEXT_EM_MM) };
  };

  const restoredFoilOf = (plotFoilId: number | null): number | null =>
    foils.some((foil) => foil.plotFoilId === plotFoilId) ? plotFoilId : defaultFoil;

  const restoredLayerOf = (
    wire: ClothingDesignLayer,
    printAreaId: number,
  ): FreeLayer | null | undefined => {
    const inkFoil = restoredFoilOf(wire.plotFoilId);
    const frame = { id: '', printAreaId, plotFoilId: inkFoil };
    if (!printAreas.some((area) => area.printAreaId === printAreaId)) {
      return undefined;
    }
    if (wire.kind === 'logo') {
      const logo = logos.find((entry) => entry.printLogoId === wire.printLogoId);
      if (
        logo === undefined ||
        logo.isPending ||
        wire.printLogoId === null ||
        wire.boxWidthMm === null ||
        wire.boxHeightMm === null ||
        (logo.kind === 'vector' && inkFoil === null)
      ) {
        return undefined;
      }
      const size = { widthMm: wire.boxWidthMm, heightMm: wire.boxHeightMm };
      return {
        ...frame,
        ...size,
        ...placementOfWire(wire, size),
        plotFoilId: logo.kind === 'vector' ? inkFoil : null,
        kind: 'logo',
        printLogoId: wire.printLogoId,
      };
    }
    if (inkFoil === null) {
      return undefined;
    }
    if (wire.kind === 'shape') {
      const shape = FREE_SHAPES.find((entry) => shapeOutlineOf(entry).pathData === wire.pathData);
      if (shape === undefined) {
        return undefined;
      }
      const outline = shapeOutlineOf(shape);
      const size = { widthMm: outline.widthMm, heightMm: outline.heightMm };
      return {
        ...frame,
        ...size,
        ...placementOfWire(wire, size),
        kind: 'shape',
        shape,
        pathData: outline.pathData,
      };
    }
    if (wire.text === null || wire.fontKey === null) {
      return undefined;
    }
    const outlined = outlineOf(wire.fontKey, wire.text);
    if (outlined === null) {
      return null;
    }
    if (outlined.outline === null) {
      return undefined;
    }
    const size = { widthMm: outlined.outline.widthMm, heightMm: outlined.outline.heightMm };

    return {
      ...frame,
      ...size,
      ...placementOfWire(wire, size),
      kind: 'text',
      text: outlined.text,
      fontKey: wire.fontKey,
      pathData: outlined.outline.pathData,
    };
  };

  const restoredOf = (data: ClothingDesignData): FreeDesign | null => {
    const restored = data.areas.flatMap((area) =>
      area.layers.map((wire) => restoredLayerOf(wire, area.printAreaId)),
    );
    if (restored.some((layer) => layer === null)) {
      return null;
    }
    const layers = restored
      .flatMap((layer) => (layer === null || layer === undefined ? [] : [layer]))
      .map((layer, index) => ({ ...layer, id: `layer-${index + 1}` }));

    return { layers, nextId: layers.length + 1 };
  };

  if (!isRestored && redoDesign !== null && offered && logosQuery.data !== undefined) {
    const restored = restoredOf(redoDesign);
    if (restored !== null) {
      setRestored(true);
      editor.load(restored);
    }
  }

  const addText = (): void => {
    const outlined = outlineOf(DEFAULT_FONT, DEFAULT_TEXT);
    if (outlined === null || outlined.outline === null || focus === null || !hasRoom) {
      return;
    }
    const { outline } = outlined;
    const targetHeight = Math.min(focus.area.maxHeightMm * TEXT_HEIGHT_SHARE, TEXT_HEIGHT_MAX_MM);
    const scale = Math.min(
      targetHeight / outline.heightMm,
      (focus.area.maxWidthMm * TEXT_WIDTH_SHARE) / outline.widthMm,
    );
    add({
      kind: 'text',
      text: outlined.text,
      fontKey: DEFAULT_FONT,
      pathData: outline.pathData,
      printAreaId: focus.area.printAreaId,
      cxMm: focus.area.maxWidthMm / 2,
      cyMm: focus.area.maxHeightMm / 2,
      rotationDeg: 0,
      scale,
      widthMm: outline.widthMm,
      heightMm: outline.heightMm,
      plotFoilId: defaultFoil,
    });
    setPanel('layer');
  };

  const addShape = (shape: FreeShape): void => {
    if (focus === null || !hasRoom || defaultFoil === null) {
      return;
    }
    const outline = shapeOutlineOf(shape);
    add({
      kind: 'shape',
      shape,
      pathData: outline.pathData,
      printAreaId: focus.area.printAreaId,
      cxMm: focus.area.maxWidthMm / 2,
      cyMm: focus.area.maxHeightMm / 2,
      rotationDeg: 0,
      scale: fitScaleOf(outline.widthMm, outline.heightMm, SHAPE_SHARE),
      widthMm: outline.widthMm,
      heightMm: outline.heightMm,
      plotFoilId: defaultFoil,
    });
    setPanel(null);
  };

  const addLogo = (printLogoId: number): void => {
    if (placeLogo(printLogoId)) {
      setPanel(null);
      return;
    }
    setWaitingLogo(printLogoId);
  };

  const retext = (layer: FreeLayer, font: PlotFont, typed: string): FreeLayer => {
    const outlined = outlineOf(font, Array.from(typed).slice(0, MAX_LAYER_TEXT_CHARS).join(''));
    if (layer.kind !== 'text' || outlined === null) {
      return layer;
    }
    const { text, outline } = outlined;

    return outline === null
      ? { ...layer, text, fontKey: font, pathData: '' }
      : {
          ...layer,
          text,
          fontKey: font,
          pathData: outline.pathData,
          widthMm: outline.widthMm,
          heightMm: outline.heightMm,
        };
  };

  const setText = (typed: string): void => {
    if (selected?.kind !== 'text') {
      return;
    }
    editor.change(
      selected.id,
      (layer) => retext(layer, selected.fontKey, typed),
      `text:${selected.id}`,
    );
  };

  const setFont = (font: string): void => {
    const picked = PLOT_FONTS.find((entry) => entry === font);
    if (selected?.kind !== 'text' || picked === undefined) {
      return;
    }
    editor.change(selected.id, (layer) => retext(layer, picked, selected.text), null);
  };

  const needsFoil = (layer: FreeLayer): boolean =>
    layer.kind !== 'logo' ||
    logos.find((logo) => logo.printLogoId === layer.printLogoId)?.kind !== 'raster';

  const setFoil = (plotFoilId: string): void => {
    if (selected === null || !needsFoil(selected)) {
      return;
    }
    editor.change(selected.id, (layer) => ({ ...layer, plotFoilId: Number(plotFoilId) }), null);
  };

  const scaleBy = (direction: 1 | -1): void => {
    if (selected === null) {
      return;
    }
    const factor = direction === 1 ? SCALE_STEP : 1 / SCALE_STEP;
    editor.change(selected.id, (layer) => ({ ...layer, scale: layer.scale * factor }), null);
  };

  const turnBy = (direction: 1 | -1): void => {
    if (selected === null) {
      return;
    }
    editor.change(
      selected.id,
      (layer) => ({ ...layer, rotationDeg: layer.rotationDeg + direction * TURN_STEP_DEG }),
      null,
    );
  };

  const unusableLabelOf = (logo: PrintLogo): string | null => {
    if (logo.isPending) {
      return LOGO_PENDING_LABEL;
    }
    if (logo.kind === 'vector' && defaultFoil === null) {
      return LOGO_NEEDS_FOIL_LABEL;
    }

    return logoReadings.unreadable.has(logo.printLogoId) ? LOGO_UNREADABLE_LABEL : null;
  };

  const areaNameOf = (printAreaId: number): string =>
    printAreas.find((area) => area.printAreaId === printAreaId)?.name ?? '';

  const layerRows: FreeLayerRow[] = [...design.layers].reverse().map((layer) => {
    const sameArea = layersInArea(design.layers, layer.printAreaId);
    const position = sameArea.indexOf(layer);

    return {
      id: layer.id,
      kind: layer.kind,
      name: layerNameOf(layer, logos),
      areaName: areaNameOf(layer.printAreaId),
      selected: layer.id === selected?.id,
      canRaise: position < sameArea.length - 1,
      canLower: position > 0,
    };
  });

  const stageAreas: FreeStageArea[] = sideViews.map((view) => {
    const layers = layersInArea(design.layers, view.area.printAreaId);

    return {
      view,
      focused: view.area.printAreaId === focus?.area.printAreaId,
      layers,
      ink: layers.flatMap((layer) => {
        const ink = freeInkOf(layer, logos, foils);
        return ink === null ? [] : [ink];
      }),
    };
  });

  const isComplete = design.layers.every((layer) => layer.kind !== 'text' || layer.pathData !== '');
  const data = isComplete ? freeDesignDataOf(design) : null;
  const designKey = data === null ? null : JSON.stringify(data);
  const settledKey = useDebouncedValue(designKey, QUOTE_DELAY_MS);
  const quote = useClothingDesignQuoteQuery(article?.clothingArticleId ?? 0, settledKey);
  const quoteIsCurrent =
    designKey !== null &&
    quote.data !== undefined &&
    !quote.isPlaceholderData &&
    !quote.isFetching &&
    settledKey === designKey;
  const printPriceCents = quoteIsCurrent ? (quote.data?.printPriceCents ?? null) : null;

  const toCart = (): void => {
    void navigate({ to: CLOTHING_CART_PATH });
  };

  const addToCart = (): void => {
    if (article === null || variant === null || data === null || printPriceCents === null) {
      return;
    }
    const item = {
      ...freeCartItemOf(article, variant),
      design: {
        designKey: newRequestKey(),
        data,
        printPriceCents,
        templateName: null,
        texts: designTextsOfFree(design),
      },
    };
    const outcome = redoLine === null ? cart.add(item, 1) : cart.replace(lineKeyOf(redoLine), item);
    raiseNotice(addNoticeOf(outcome, toCart));
    if (outcome !== 'unsaved' && outcome !== 'full') {
      toCart();
    }
  };

  const quoteRefusal = data === null ? null : refusalMessageOf(quote.error);
  const quoteFailed = data !== null && quote.isError && refusalOf(quote.error) === null;
  const contextOf = (): string => {
    if (variant === null) {
      return PICK_SIZE_CONTEXT;
    }
    if (waitingLogo !== null) {
      return LOGO_PENDING_CONTEXT;
    }
    if (data === null) {
      return design.layers.length === 0 ? START_DESIGN_CONTEXT : EMPTY_TEXT_CONTEXT;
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

  const pickSide = (next: KkGarmentSide): void => {
    setPickedSide(next);
    setPickedArea(null);
    editor.select(null);
    canvas.refit();
  };

  const selectedView = areaViews.find((view) => view.area.printAreaId === selected?.printAreaId);

  return {
    load: articleId === null ? missingLoadOf(query) : clothingLoadOf(query),
    article: offered ? article : null,
    isTouch: touchMode.isTouch,
    hasSideSheet: touchMode.hasSideSheet,
    editor,
    canvas,
    side,
    sides,
    pickSide,
    areaChoices: sideViews.map((view) => ({
      id: String(view.area.printAreaId),
      label: view.area.name,
    })),
    focusAreaId: focus === null ? null : String(focus.area.printAreaId),
    pickArea: (id) => {
      setPickedArea(Number(id));
      editor.select(null);
      canvas.refit();
    },
    colourHex,
    photo: article === null ? null : photoOfSide(article, side),
    stageAreas,
    panel,
    openPanel: setPanel,
    canAddInk: hasRoom && defaultFoil !== null && !plotFaces.failed,
    canAddLogo: hasRoom,
    canAddShape: hasRoom && defaultFoil !== null,
    addText,
    addShape,
    addLogo,
    setText,
    setFont,
    setFoil,
    scaleBy,
    turnBy,
    removeSelected: () => {
      if (selected !== null) {
        editor.remove(selected.id);
      }
    },
    restack: editor.restack,
    remove: editor.remove,
    selectLayer: (id) => {
      const layer = design.layers.find((entry) => entry.id === id);
      const layerSide = printAreas.find((area) => area.printAreaId === layer?.printAreaId)?.side;
      if (layer === undefined || layerSide === undefined) {
        return;
      }
      if (layerSide !== side) {
        setPickedSide(layerSide);
        canvas.refit();
      }
      setPickedArea(layer.printAreaId);
      editor.select(id);
    },
    layerRows,
    selectedHeightMm:
      selected === null || selectedView === undefined
        ? null
        : spanOf(selected, selected.rotationDeg).heightMm * selected.scale,
    selectedNeedsFoil: selected !== null && needsFoil(selected),
    fontChoices: PLOT_FONTS.map((font) => ({ id: font, label: PLOT_FONT_LABELS[font] })),
    foilSwatches: foils.map((foil) => ({
      id: String(foil.plotFoilId),
      label: foil.name,
      colour: foil.colourHex,
    })),
    foilNameOf: (plotFoilId) => foils.find((foil) => foil.plotFoilId === plotFoilId)?.name ?? '',
    logoChoices: logos.map((logo) =>
      freeLogoChoiceOf(logo, unusableLabelOf(logo), logoRemoveLabelOf),
    ),
    logoHide,
    upload,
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
    garmentLabel: [colourName, variant?.size]
      .filter((part) => part !== undefined && part !== null)
      .join(' · '),
    quoteRefusal,
    quoteFailed,
    quoteRetrying: quote.isFetching,
    retryQuote: () => {
      void quote.refetch();
    },
    fontsFailed: plotFaces.failed,
    retryFonts: plotFaces.retry,
    isRedo: redoLine !== null,
    action: {
      context: contextOf(),
      primary: {
        label: ADD_TO_CART_LABEL,
        icon: 'shoppingBag',
        onSelect: addToCart,
        disabled: !cart.ready || variant === null || printPriceCents === null,
      },
    },
  };
};
