import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import type { KkSizeOption } from '@furria/ui/KkSizePicker';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import type { PrintLogo } from '@/features/print-logos/schemas';
import type { DesignLogoChoice } from '../design-garment';
import { foilSwatchesOf, garmentPhotoOf } from '../design-garment';
import type { ClothingShopFoil } from '../design-schemas';
import type { FreeDesign, FreeLayer } from '../free-design';
import { layersInArea, spanOf } from '../free-design';
import type {
  FreeDesignPanels,
  FreeDesignStage,
  FreeLayerRow,
  FreePanel,
  FreeSelection,
  FreeStageArea,
} from '../free-design-types';
import type { FreeAreaView } from '../free-design-view';
import { freeInkOf, layerNameOf } from '../free-design-view';
import { PLOT_FONT_LABELS, PLOT_FONTS } from '../plot-fonts';
import type { PrintArea } from '../print-schemas';
import type { ClothingShopArticle } from '../schemas';
import type { FreeDesignCanvas } from './use-free-design-canvas';
import { sameShape, useSteadyValue } from './use-steady-value';

const SELECTION_DEPTH = 1;
const ROWS_DEPTH = 2;
const PANELS_DEPTH = 4;

const sameSelection = (held: FreeSelection | null, next: FreeSelection | null): boolean =>
  held === null || next === null ? held === next : sameShape(held, next, SELECTION_DEPTH);

const sameRows = (held: readonly FreeLayerRow[], next: readonly FreeLayerRow[]): boolean =>
  sameShape(held, next, ROWS_DEPTH);

const samePanels = (held: FreeDesignPanels, next: FreeDesignPanels): boolean =>
  sameShape(held, next, PANELS_DEPTH);

export interface FreeGarmentChoice {
  swatches: readonly KkSwatch[];
  colourName: string | null;
  sizes: readonly KkSizeOption[];
  size: string | null;
  pickColour: (colourName: string) => void;
  pickSize: (size: string) => void;
  garmentLabel: string;
  colourHex: string;
}

export interface FreeQuoteState {
  quoteRefusal: string | null;
  quoteFailed: boolean;
  quoteRetrying: boolean;
}

export interface FreeDesignViewInputs {
  article: ClothingShopArticle | null;
  isTouch: boolean;
  canvas: FreeDesignCanvas;
  design: FreeDesign;
  selected: FreeLayer | null;
  canUndo: boolean;
  canRedo: boolean;
  printAreas: readonly PrintArea[];
  sideViews: readonly FreeAreaView[];
  focus: FreeAreaView | null;
  side: KkGarmentSide;
  sides: readonly KkGarmentSide[];
  panel: FreePanel | null;
  hasRoom: boolean;
  defaultFoil: number | null;
  foils: readonly ClothingShopFoil[];
  logos: readonly PrintLogo[];
  logoChoices: readonly DesignLogoChoice[];
  uploadRejection: string | null;
  uploading: boolean;
  needsFoil: (layer: FreeLayer) => boolean;
  garment: FreeGarmentChoice;
  quote: FreeQuoteState;
  fontsFailed: boolean;
  restoreNotice: string | null;
}

export interface FreeDesignView {
  stage: FreeDesignStage;
  panels: FreeDesignPanels;
}

const FONT_CHOICES: readonly KkChoiceChip[] = PLOT_FONTS.map((font) => ({
  id: font,
  label: PLOT_FONT_LABELS[font],
}));

export const useFreeDesignView = (inputs: FreeDesignViewInputs): FreeDesignView => {
  const { design, selected, logos, focus, garment, quote } = inputs;

  const areaNameOf = (printAreaId: number): string =>
    inputs.printAreas.find((area) => area.printAreaId === printAreaId)?.name ?? '';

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
          needsFoil: inputs.needsFoil(selected),
          canRaise: selectedRow.canRaise,
          canLower: selectedRow.canLower,
          heightMm: spanOf(selected, selected.rotationDeg).heightMm * selected.scale,
          rotationDeg: selected.rotationDeg,
        },
    sameSelection,
  );

  const stageAreas: FreeStageArea[] = inputs.sideViews.map((view) => {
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
        const ink = freeInkOf(layer, logos, inputs.foils);
        return ink === null ? [] : [ink];
      }),
    };
  });

  const canInk = inputs.hasRoom && inputs.defaultFoil !== null;
  const panels = useSteadyValue<FreeDesignPanels>(
    {
      isTouch: inputs.isTouch,
      panel: inputs.panel,
      side: inputs.side,
      sides: inputs.sides,
      areaChoices: inputs.sideViews.map((view) => ({
        id: String(view.area.printAreaId),
        label: view.area.name,
      })),
      focusAreaId: focus === null ? null : String(focus.area.printAreaId),
      canAddInk: canInk && !inputs.fontsFailed,
      canAddLogo: inputs.hasRoom,
      canAddShape: canInk,
      canUndo: inputs.canUndo,
      canRedo: inputs.canRedo,
      layerRows,
      selection,
      fontChoices: FONT_CHOICES,
      foilSwatches: foilSwatchesOf(inputs.foils),
      logoChoices: inputs.logoChoices,
      uploadRejection: inputs.uploadRejection,
      uploading: inputs.uploading,
      swatches: garment.swatches,
      colourName: garment.colourName,
      sizes: garment.sizes,
      size: garment.size,
      pickColour: garment.pickColour,
      pickSize: garment.pickSize,
      garmentLabel: garment.garmentLabel,
      quoteRefusal: quote.quoteRefusal,
      quoteFailed: quote.quoteFailed,
      quoteRetrying: quote.quoteRetrying,
      fontsFailed: inputs.fontsFailed,
      restoreNotice: inputs.restoreNotice,
    },
    samePanels,
  );

  return {
    stage: {
      article: inputs.article,
      isTouch: inputs.isTouch,
      canvas: inputs.canvas,
      side: inputs.side,
      colourHex: garment.colourHex,
      photo: garmentPhotoOf(inputs.article, inputs.side),
      stageAreas,
    },
    panels,
  };
};
