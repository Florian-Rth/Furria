import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import type { KkImageSource } from '@furria/ui/image-source';
import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import type { KkSizeOption } from '@furria/ui/KkSizePicker';
import type { KkSwatch } from '@furria/ui/KkSwatchPicker';
import type { KkPrintInkLayer } from '@furria/ui/print-stage-geometry';
import type { DesignLogoChoice } from './design-garment';
import type { FreeLayer, FreeShape, RestackDirection } from './free-design';
import type { FreeAreaView } from './free-design-view';
import type { FreeDesignCanvas } from './hooks/use-free-design-canvas';
import type { PlotFont } from './print-schemas';
import type { ClothingShopArticle } from './schemas';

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
  restoreNotice: string | null;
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
  dismissRestoreNotice: () => void;
}
