import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import type { KkImageSource } from '@furria/ui/image-source';
import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import type { KkSizeOption } from '@furria/ui/KkSizePicker';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import type { KkPrintInkLayer } from '@furria/ui/print-stage-geometry';
import type { KkScreenActionBar } from '@furria/ui/screen-declaration';
import { useLayoutEffect, useRef, useState } from 'react';
import { usePlanTouchMode } from '@/features/hall-plan/use-plan-touch-mode';
import type { PrintLogoUpload } from '@/features/print-logos/hooks/use-print-logo-upload';
import type { ClothingLoad } from '../clothing-load';
import { clothingLoadOf, missingLoadOf } from '../clothing-load';
import type { DesignLogoChoice } from '../design-garment';
import { garmentPhotoOf } from '../design-garment';
import type { ClothingDesignData, ClothingDesignLayer } from '../design-schemas';
import type {
  FreeDesign,
  FreeLayer,
  FreeShape,
  NewFreeLayer,
  RestackDirection,
} from '../free-design';
import {
  designTextsOfFree,
  freeDesignDataOf,
  layersInArea,
  MAX_LAYER_TEXT_CHARS,
  MAX_LAYERS_PER_AREA,
  pathExtentOf,
  placementOfWire,
  spanOf,
} from '../free-design';
import { DEFAULT_TEXT, EMPTY_TEXT_CONTEXT, START_DESIGN_CONTEXT } from '../free-design-copy';
import type { FreeKeyCommand } from '../free-design-keys';
import type { FreeAreaView } from '../free-design-view';
import { areaViewOf, contrastingFoilOf, freeInkOf, layerNameOf } from '../free-design-view';
import { FREE_SHAPES, shapeOutlineOf } from '../free-shapes';
import { PLOT_FONT_LABELS, PLOT_FONTS } from '../plot-fonts';
import { capHeightOf, outlineText, plottableTextOf } from '../plot-outline';
import type { PlotFont } from '../print-schemas';
import type { ClothingShopArticle } from '../schemas';
import { LOGO_PENDING_CONTEXT } from '../template-copy';
import { useClothingCart } from './use-clothing-cart';
import { useDesignCheckout } from './use-design-checkout';
import { useDesignGarment } from './use-design-garment';
import { useDesignLogos } from './use-design-logos';
import type { FreeDesignCanvas } from './use-free-design-canvas';
import { useFreeDesignCanvas } from './use-free-design-canvas';
import { useFreeDesignEditor } from './use-free-design-editor';
import { useFreeDesignKeyboard } from './use-free-design-keyboard';
import type { OwnLogoHide } from './use-own-logo-hide';
import { usePlotFaces } from './use-plot-faces';
import { sameShape, useSteadyValue } from './use-steady-value';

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

export interface FreeSelection {
  id: string;
  kind: FreeLayer['kind'];
  name: string;
  text: string | null;
  fontKey: PlotFont | null;
  plotFoilId: number | null;
  needsFoil: boolean;
  canRaise: boolean;
  canLower: boolean;
  heightMm: number;
  rotationDeg: number;
}

export interface FreeLayerHit {
  layer: FreeLayer;
  label: string;
  selected: boolean;
}

export interface FreeStageArea {
  view: FreeAreaView;
  focused: boolean;
  ink: readonly KkPrintInkLayer[];
  hits: readonly FreeLayerHit[];
}

export interface FreeDesignStage {
  article: ClothingShopArticle | null;
  isTouch: boolean;
  canvas: FreeDesignCanvas;
  side: KkGarmentSide;
  colourHex: string;
  photo: KkImageSource | null;
  stageAreas: readonly FreeStageArea[];
}

export interface FreeDesignPanels {
  isTouch: boolean;
  panel: FreePanel | null;
  side: KkGarmentSide;
  sides: readonly KkGarmentSide[];
  areaChoices: readonly KkChoiceChip[];
  focusAreaId: string | null;
  canAddInk: boolean;
  canAddLogo: boolean;
  canAddShape: boolean;
  canUndo: boolean;
  canRedo: boolean;
  layerRows: readonly FreeLayerRow[];
  selection: FreeSelection | null;
  fontChoices: readonly KkChoiceChip[];
  foilSwatches: readonly KkSwatch[];
  logoChoices: readonly DesignLogoChoice[];
  uploadRejection: string | null;
  uploading: boolean;
  swatches: readonly KkSwatch[];
  colourName: string | null;
  sizes: readonly KkSizeOption[];
  size: string | null;
  pickColour: (colourName: string) => void;
  pickSize: (size: string) => void;
  garmentLabel: string;
  quoteRefusal: string | null;
  quoteFailed: boolean;
  quoteRetrying: boolean;
  fontsFailed: boolean;
}

export interface FreeDesignActions {
  openPanel: (panel: FreePanel | null) => void;
  pickSide: (side: KkGarmentSide) => void;
  pickArea: (id: string) => void;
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
  focusLayer: (id: string) => void;
  undo: () => void;
  redo: () => void;
  retryQuote: () => void;
  retryFonts: () => void;
  chooseLogoFile: () => void;
  askLogoHide: (printLogoId: number) => void;
  foilNameOf: (plotFoilId: number | null) => string;
}

export interface ClothingFreeDesignPage {
  load: ClothingLoad;
  article: ClothingShopArticle | null;
  isTouch: boolean;
  stage: FreeDesignStage;
  panels: FreeDesignPanels;
  actions: FreeDesignActions;
  logoHide: OwnLogoHide;
  upload: PrintLogoUpload;
  action: KkScreenActionBar;
  isRedo: boolean;
}

interface OutlinedText {
  text: string;
  pathData: string;
  widthMm: number;
  heightMm: number;
  capHeightMm: number;
}

const offersFreeDesign = (article: ClothingShopArticle | null): boolean =>
  article !== null &&
  article.kind === 'sale' &&
  article.isPersonalisationOffered &&
  article.printAreas.length > 0;

const SELECTION_DEPTH = 1;
const ROWS_DEPTH = 2;
const PANELS_DEPTH = 4;

const sameSelection = (held: FreeSelection | null, next: FreeSelection | null): boolean =>
  held === null || next === null ? held === next : sameShape(held, next, SELECTION_DEPTH);

const sameRows = (held: readonly FreeLayerRow[], next: readonly FreeLayerRow[]): boolean =>
  sameShape(held, next, ROWS_DEPTH);

const samePanels = (held: FreeDesignPanels, next: FreeDesignPanels): boolean =>
  sameShape(held, next, PANELS_DEPTH);

const designOfRestored = (restored: readonly (FreeLayer | undefined)[]): FreeDesign => {
  const layers = restored
    .flatMap((layer) => (layer === undefined ? [] : [layer]))
    .map((layer, index) => ({ ...layer, id: `layer-${index + 1}` }));

  return { layers, nextId: layers.length + 1 };
};

export const useClothingFreeDesignPage = (
  rawArticleId: string,
  variantId: number | null,
  redoKey: string | null,
): ClothingFreeDesignPage => {
  const cart = useClothingCart();
  const garment = useDesignGarment(rawArticleId, variantId, redoKey, cart);
  const { article, redoLine, redoDesign, variant, colourHex } = garment;
  const touchMode = usePlanTouchMode();
  const plotFaces = usePlotFaces(PLOT_FONTS);
  const [pickedSide, setPickedSide] = useState<KkGarmentSide | null>(null);
  const [pickedArea, setPickedArea] = useState<number | null>(null);
  const [panel, setPanel] = useState<FreePanel | null>(null);
  const [waitingLogo, setWaitingLogo] = useState<number | null>(null);
  const [isRestored, setRestored] = useState(false);

  const offered = offersFreeDesign(article);
  const printAreas = offered && article !== null ? article.printAreas : [];
  const areaViews = printAreas.map(areaViewOf);
  const foils = article?.foils ?? [];
  const defaultFoil = contrastingFoilOf(foils, colourHex);
  const editor = useFreeDesignEditor(printAreas);
  const { design, selected } = editor;

  const designLogos = useDesignLogos({
    onAdded: (printLogoId) => {
      setWaitingLogo(printLogoId);
      setPanel(null);
    },
    onHidden: (printLogoId) => {
      editor.removeWhere((layer) => layer.kind === 'logo' && layer.printLogoId === printLogoId);
    },
  });
  const { logos } = designLogos;

  const sides = SIDES.filter((entry) => printAreas.some((area) => area.side === entry));
  const side = pickedSide ?? sides[0] ?? 'front';
  const sideViews = areaViews.filter((view) => view.area.side === side);
  const focus =
    sideViews.find((view) => view.area.printAreaId === pickedArea) ?? sideViews[0] ?? null;
  const canvas = useFreeDesignCanvas({
    editor,
    areas: sideViews,
    focus,
    focusArea: setPickedArea,
    isTouch: touchMode.isTouch,
  });
  const focusLayers = focus === null ? [] : layersInArea(design.layers, focus.area.printAreaId);
  const hasRoom = focus !== null && focusLayers.length < MAX_LAYERS_PER_AREA;

  const fitScaleOf = (widthMm: number, heightMm: number, share: number): number =>
    focus === null
      ? 1
      : Math.min(
          (focus.area.maxWidthMm * share) / widthMm,
          (focus.area.maxHeightMm * share) / heightMm,
        );

  const logoLayerOf = (printLogoId: number): NewFreeLayer | null => {
    const logo = logos.find((entry) => entry.printLogoId === printLogoId);
    const aspect = designLogos.aspects.get(printLogoId);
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
    editor.add(layer);
    return true;
  };

  const waitingFor = logos.find((logo) => logo.printLogoId === waitingLogo) ?? null;
  const waitingIsStuck =
    waitingFor !== null &&
    (designLogos.unreadable.has(waitingFor.printLogoId) ||
      (waitingFor.kind === 'vector' && defaultFoil === null));
  if (waitingLogo !== null && (waitingIsStuck || logoLayerOf(waitingLogo) !== null)) {
    setWaitingLogo(null);
    if (!(waitingIsStuck || placeLogo(waitingLogo))) {
      setPanel('logo');
    }
  }

  const outlineOf = (font: PlotFont, text: string): OutlinedText | null | undefined => {
    const faces = plotFaces.faces.get(font);
    if (faces === undefined) {
      return undefined;
    }
    const plottable = plottableTextOf(faces, text);
    const outline = outlineText(faces, plottable, TEXT_EM_MM);
    if (outline === null) {
      return null;
    }

    return {
      ...outline,
      text: plottable,
      capHeightMm: capHeightOf(faces, TEXT_EM_MM) ?? TEXT_EM_MM,
    };
  };

  const restoredFoilOf = (plotFoilId: number | null): number | null =>
    foils.some((foil) => foil.plotFoilId === plotFoilId) ? plotFoilId : defaultFoil;

  const restoredLogoOf = (
    wire: ClothingDesignLayer,
    printAreaId: number,
    inkFoil: number | null,
  ): FreeLayer | undefined => {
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
      id: '',
      printAreaId,
      ...size,
      ...placementOfWire(wire, size),
      plotFoilId: logo.kind === 'vector' ? inkFoil : null,
      kind: 'logo',
      printLogoId: wire.printLogoId,
    };
  };

  const restoredShapeOf = (
    wire: ClothingDesignLayer,
    printAreaId: number,
    inkFoil: number,
  ): FreeLayer | undefined => {
    const shape = FREE_SHAPES.find((entry) => shapeOutlineOf(entry).pathData === wire.pathData);
    if (shape === undefined) {
      return undefined;
    }
    const outline = shapeOutlineOf(shape);
    const size = { widthMm: outline.widthMm, heightMm: outline.heightMm };

    return {
      id: '',
      printAreaId,
      plotFoilId: inkFoil,
      ...size,
      ...placementOfWire(wire, size),
      kind: 'shape',
      shape,
      pathData: outline.pathData,
    };
  };

  const restoredTextOf = (
    wire: ClothingDesignLayer,
    printAreaId: number,
    inkFoil: number,
  ): FreeLayer | null | undefined => {
    if (wire.text === null || wire.fontKey === null) {
      return undefined;
    }
    const outlined = outlineOf(wire.fontKey, wire.text);
    if (outlined === null || outlined === undefined) {
      return outlined === undefined ? null : undefined;
    }
    const stored = wire.pathData === null ? null : pathExtentOf(wire.pathData);
    const fresh = pathExtentOf(outlined.pathData);
    const sizeRatio =
      stored === null || fresh === null || fresh.widthMm <= 0 ? 1 : stored.widthMm / fresh.widthMm;
    const size = { widthMm: outlined.widthMm, heightMm: outlined.heightMm };
    const placement = placementOfWire({ ...wire, scale: wire.scale * sizeRatio }, size);

    return {
      id: '',
      printAreaId,
      plotFoilId: inkFoil,
      ...size,
      ...placement,
      kind: 'text',
      text: outlined.text,
      fontKey: wire.fontKey,
      pathData: outlined.pathData,
      capHeightMm: outlined.capHeightMm,
      intendedHeightMm: outlined.capHeightMm * placement.scale,
    };
  };

  const restoredLayerOf = (
    wire: ClothingDesignLayer,
    printAreaId: number,
  ): FreeLayer | null | undefined => {
    const inkFoil = restoredFoilOf(wire.plotFoilId);
    if (!printAreas.some((area) => area.printAreaId === printAreaId)) {
      return undefined;
    }
    if (wire.kind === 'logo') {
      return restoredLogoOf(wire, printAreaId, inkFoil);
    }
    if (inkFoil === null) {
      return undefined;
    }

    return wire.kind === 'shape'
      ? restoredShapeOf(wire, printAreaId, inkFoil)
      : restoredTextOf(wire, printAreaId, inkFoil);
  };

  const restoredOf = (data: ClothingDesignData): FreeDesign | null => {
    const restored = data.areas.flatMap((area) =>
      area.layers.map((wire) => restoredLayerOf(wire, area.printAreaId)),
    );

    return restored.some((layer) => layer === null)
      ? null
      : designOfRestored(restored.flatMap((layer) => (layer === null ? [] : [layer])));
  };

  if (!isRestored && redoDesign !== null && offered && designLogos.isSettled) {
    const restored = restoredOf(redoDesign);
    if (restored !== null) {
      const firstArea = printAreas.find(
        (area) => area.printAreaId === restored.layers[0]?.printAreaId,
      );
      setRestored(true);
      editor.load(restored);
      if (firstArea !== undefined) {
        setPickedSide(firstArea.side);
        setPickedArea(firstArea.printAreaId);
      }
    }
  }

  const addText = (): void => {
    const outlined = outlineOf(DEFAULT_FONT, DEFAULT_TEXT);
    if (outlined === null || outlined === undefined || focus === null || !hasRoom) {
      return;
    }
    const capHeight = Math.min(focus.area.maxHeightMm * TEXT_HEIGHT_SHARE, TEXT_HEIGHT_MAX_MM);
    const scale = Math.min(
      capHeight / outlined.capHeightMm,
      (focus.area.maxWidthMm * TEXT_WIDTH_SHARE) / outlined.widthMm,
    );
    editor.add({
      kind: 'text',
      text: outlined.text,
      fontKey: DEFAULT_FONT,
      pathData: outlined.pathData,
      capHeightMm: outlined.capHeightMm,
      intendedHeightMm: outlined.capHeightMm * scale,
      printAreaId: focus.area.printAreaId,
      cxMm: focus.area.maxWidthMm / 2,
      cyMm: focus.area.maxHeightMm / 2,
      rotationDeg: 0,
      scale,
      widthMm: outlined.widthMm,
      heightMm: outlined.heightMm,
      plotFoilId: defaultFoil,
    });
    setPanel('layer');
  };

  const addShape = (shape: FreeShape): void => {
    if (focus === null || !hasRoom || defaultFoil === null) {
      return;
    }
    const outline = shapeOutlineOf(shape);
    editor.add({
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
    const text = Array.from(typed).slice(0, MAX_LAYER_TEXT_CHARS).join('');
    const outlined = outlineOf(font, text);
    if (layer.kind !== 'text' || outlined === undefined) {
      return layer;
    }
    if (outlined === null) {
      return { ...layer, text, fontKey: font, pathData: '' };
    }

    return {
      ...layer,
      text: outlined.text,
      fontKey: font,
      pathData: outlined.pathData,
      widthMm: outlined.widthMm,
      heightMm: outlined.heightMm,
      capHeightMm: outlined.capHeightMm,
    };
  };

  const needsFoil = (layer: FreeLayer): boolean =>
    layer.kind !== 'logo' ||
    logos.find((logo) => logo.printLogoId === layer.printLogoId)?.kind !== 'raster';

  const areaNameOf = (printAreaId: number): string =>
    printAreas.find((area) => area.printAreaId === printAreaId)?.name ?? '';

  const selectLayer = (id: string): void => {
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
  };

  const runKey = (command: FreeKeyCommand): boolean => {
    switch (command.kind) {
      case 'undo':
        editor.undo();
        return true;
      case 'redo':
        editor.redo();
        return true;
      case 'delete':
        if (selected === null) {
          return false;
        }
        editor.remove(selected.id);
        return true;
      case 'nudge':
        if (selected === null) {
          return false;
        }
        editor.change(
          selected.id,
          (layer) => ({
            ...layer,
            cxMm: layer.cxMm + command.xMm,
            cyMm: layer.cyMm + command.yMm,
          }),
          `nudge:${selected.id}`,
        );
        return true;
    }
  };
  useFreeDesignKeyboard(!touchMode.isTouch && offered, runKey, editor.settle);

  const isComplete = design.layers.every((layer) => layer.kind !== 'text' || layer.pathData !== '');
  const data = isComplete ? freeDesignDataOf(design) : null;
  const blockedContext =
    waitingLogo !== null
      ? LOGO_PENDING_CONTEXT
      : data !== null
        ? null
        : design.layers.length === 0
          ? START_DESIGN_CONTEXT
          : EMPTY_TEXT_CONTEXT;
  const checkout = useDesignCheckout({
    article,
    variant,
    design: data,
    blockedContext,
    templateName: null,
    texts: () => designTextsOfFree(design),
    redoLine,
    cart,
  });

  const handlers: FreeDesignActions = {
    openPanel: setPanel,
    pickSide: (next) => {
      setPickedSide(next);
      setPickedArea(null);
      editor.select(null);
      canvas.refit();
    },
    pickArea: (id) => {
      setPickedArea(Number(id));
      editor.select(null);
      canvas.refit();
    },
    addText,
    addShape,
    addLogo,
    setText: (typed) => {
      if (selected?.kind !== 'text') {
        return;
      }
      editor.change(
        selected.id,
        (layer) => retext(layer, selected.fontKey, typed),
        `text:${selected.id}`,
      );
    },
    setFont: (font) => {
      const picked = PLOT_FONTS.find((entry) => entry === font);
      if (selected?.kind !== 'text' || picked === undefined) {
        return;
      }
      editor.change(selected.id, (layer) => retext(layer, picked, selected.text), null);
    },
    setFoil: (plotFoilId) => {
      if (selected === null || !needsFoil(selected)) {
        return;
      }
      editor.change(selected.id, (layer) => ({ ...layer, plotFoilId: Number(plotFoilId) }), null);
    },
    scaleBy: (direction) => {
      if (selected === null) {
        return;
      }
      const factor = direction === 1 ? SCALE_STEP : 1 / SCALE_STEP;
      editor.change(selected.id, (layer) => ({ ...layer, scale: layer.scale * factor }), null);
    },
    turnBy: (direction) => {
      if (selected === null) {
        return;
      }
      editor.change(
        selected.id,
        (layer) => ({ ...layer, rotationDeg: layer.rotationDeg + direction * TURN_STEP_DEG }),
        null,
      );
    },
    removeSelected: () => {
      if (selected !== null) {
        editor.remove(selected.id);
      }
    },
    restack: editor.restack,
    remove: editor.remove,
    selectLayer,
    focusLayer: (id) => {
      if (id !== selected?.id) {
        selectLayer(id);
      }
    },
    undo: editor.undo,
    redo: editor.redo,
    retryQuote: checkout.retryQuote,
    retryFonts: plotFaces.retry,
    chooseLogoFile: designLogos.upload.chooseFile,
    askLogoHide: designLogos.logoHide.ask,
    foilNameOf: (plotFoilId) => foils.find((foil) => foil.plotFoilId === plotFoilId)?.name ?? '',
  };
  const latest = useRef(handlers);
  useLayoutEffect(() => {
    latest.current = handlers;
  });
  const [actions] = useState<FreeDesignActions>(() => ({
    openPanel: (next) => latest.current.openPanel(next),
    pickSide: (next) => latest.current.pickSide(next),
    pickArea: (id) => latest.current.pickArea(id),
    addText: () => latest.current.addText(),
    addShape: (shape) => latest.current.addShape(shape),
    addLogo: (printLogoId) => latest.current.addLogo(printLogoId),
    setText: (text) => latest.current.setText(text),
    setFont: (font) => latest.current.setFont(font),
    setFoil: (plotFoilId) => latest.current.setFoil(plotFoilId),
    scaleBy: (direction) => latest.current.scaleBy(direction),
    turnBy: (direction) => latest.current.turnBy(direction),
    removeSelected: () => latest.current.removeSelected(),
    restack: (id, direction) => latest.current.restack(id, direction),
    remove: (id) => latest.current.remove(id),
    selectLayer: (id) => latest.current.selectLayer(id),
    focusLayer: (id) => latest.current.focusLayer(id),
    undo: () => latest.current.undo(),
    redo: () => latest.current.redo(),
    retryQuote: () => latest.current.retryQuote(),
    retryFonts: () => latest.current.retryFonts(),
    chooseLogoFile: () => latest.current.chooseLogoFile(),
    askLogoHide: (printLogoId) => latest.current.askLogoHide(printLogoId),
    foilNameOf: (plotFoilId) => latest.current.foilNameOf(plotFoilId),
  }));

  const rowOf = (layer: FreeLayer): FreeLayerRow => {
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
  };
  const layerRows = useSteadyValue([...design.layers].reverse().map(rowOf), sameRows);

  const selectedRow = selected === null ? null : rowOf(selected);
  const selection = useSteadyValue<FreeSelection | null>(
    selected === null || selectedRow === null
      ? null
      : {
          id: selected.id,
          kind: selected.kind,
          name: selectedRow.name,
          text: selected.kind === 'text' ? selected.text : null,
          fontKey: selected.kind === 'text' ? selected.fontKey : null,
          plotFoilId: selected.plotFoilId,
          needsFoil: needsFoil(selected),
          canRaise: selectedRow.canRaise,
          canLower: selectedRow.canLower,
          heightMm: spanOf(selected, selected.rotationDeg).heightMm * selected.scale,
          rotationDeg: selected.rotationDeg,
        },
    sameSelection,
  );

  const stageAreas: FreeStageArea[] = sideViews.map((view) => {
    const layers = layersInArea(design.layers, view.area.printAreaId);

    return {
      view,
      focused: view.area.printAreaId === focus?.area.printAreaId,
      hits: layers.map((layer) => ({
        layer,
        label: layerNameOf(layer, logos),
        selected: layer.id === selected?.id,
      })),
      ink: layers.flatMap((layer) => {
        const ink = freeInkOf(layer, logos, foils);
        return ink === null ? [] : [ink];
      }),
    };
  });

  const panels = useSteadyValue<FreeDesignPanels>(
    {
      isTouch: touchMode.isTouch,
      panel,
      side,
      sides,
      areaChoices: sideViews.map((view) => ({
        id: String(view.area.printAreaId),
        label: view.area.name,
      })),
      focusAreaId: focus === null ? null : String(focus.area.printAreaId),
      canAddInk: hasRoom && defaultFoil !== null && !plotFaces.failed,
      canAddLogo: hasRoom,
      canAddShape: hasRoom && defaultFoil !== null,
      canUndo: editor.canUndo,
      canRedo: editor.canRedo,
      layerRows,
      selection,
      fontChoices: PLOT_FONTS.map((font) => ({ id: font, label: PLOT_FONT_LABELS[font] })),
      foilSwatches: foils.map((foil) => ({
        id: String(foil.plotFoilId),
        label: foil.name,
        colour: foil.colourHex,
      })),
      logoChoices: designLogos.choicesOf(defaultFoil !== null),
      uploadRejection: designLogos.upload.rejection,
      uploading: designLogos.upload.uploading,
      swatches: garment.swatches,
      colourName: garment.colourName,
      sizes: garment.sizes,
      size: garment.size,
      pickColour: garment.pickColour,
      pickSize: garment.pickSize,
      garmentLabel: garment.garmentLabel,
      quoteRefusal: checkout.quoteRefusal,
      quoteFailed: checkout.quoteFailed,
      quoteRetrying: checkout.quoteRetrying,
      fontsFailed: plotFaces.failed,
    },
    samePanels,
  );

  const loadOf = (): ClothingLoad => {
    if (garment.articleId === null) {
      return missingLoadOf(garment.query);
    }
    const load = clothingLoadOf(garment.query);
    const awaitsRestore = redoDesign !== null && offered && !isRestored && !plotFaces.failed;

    return load.state === 'ready' && awaitsRestore ? { ...load, state: 'loading' } : load;
  };

  return {
    load: loadOf(),
    article: offered ? article : null,
    isTouch: touchMode.isTouch,
    stage: {
      article: offered ? article : null,
      isTouch: touchMode.isTouch,
      canvas,
      side,
      colourHex,
      photo: garmentPhotoOf(article, side),
      stageAreas,
    },
    panels,
    actions,
    logoHide: designLogos.logoHide,
    upload: designLogos.upload,
    action: checkout.action,
    isRedo: redoLine !== null,
  };
};
