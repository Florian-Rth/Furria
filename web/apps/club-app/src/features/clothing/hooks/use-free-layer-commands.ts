import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import type { PrintLogo } from '@/features/print-logos/schemas';
import type { FreeLayer, FreeShape, NewFreeLayer } from '../free-design';
import { MAX_LAYER_TEXT_CHARS } from '../free-design';
import { DEFAULT_TEXT } from '../free-design-copy';
import type { FreeKeyCommand } from '../free-design-keys';
import type { FreePanel } from '../free-design-types';
import type { FreeAreaView } from '../free-design-view';
import { shapeOutlineOf } from '../free-shapes';
import type { OutlinedText } from '../free-text-outline';
import { PLOT_FONTS } from '../plot-fonts';
import type { PlotFont, PrintArea } from '../print-schemas';
import type { FreeDesignEditor } from './use-free-design-editor';

const TEXT_HEIGHT_SHARE = 0.25;
const TEXT_HEIGHT_MAX_MM = 60;
const TEXT_WIDTH_SHARE = 0.8;
const LOGO_SIDE_MM = 100;
const LOGO_SHARE = 0.6;
const SHAPE_SHARE = 0.4;
const DEFAULT_FONT: PlotFont = 'block';
const SCALE_STEP = 1.1;
const TURN_STEP_DEG = 15;

export interface FreeLayerCommandInputs {
  editor: FreeDesignEditor;
  printAreas: readonly PrintArea[];
  focus: FreeAreaView | null;
  hasRoom: boolean;
  side: KkGarmentSide;
  defaultFoil: number | null;
  logos: readonly PrintLogo[];
  logoAspects: ReadonlyMap<number, number>;
  unreadableLogos: ReadonlySet<number>;
  outlineOf: (font: PlotFont, text: string) => OutlinedText | null | undefined;
  waitingLogo: number | null;
  setWaitingLogo: (printLogoId: number | null) => void;
  setPanel: (panel: FreePanel | null) => void;
  showLayerArea: (side: KkGarmentSide, printAreaId: number) => void;
  refit: () => void;
}

export interface FreeLayerCommands {
  addText: () => void;
  addShape: (shape: FreeShape) => void;
  addLogo: (printLogoId: number) => void;
  setText: (typed: string) => void;
  setFont: (font: string) => void;
  setFoil: (plotFoilId: string) => void;
  scaleBy: (direction: 1 | -1) => void;
  turnBy: (direction: 1 | -1) => void;
  removeSelected: () => void;
  selectLayer: (id: string) => void;
  runKey: (command: FreeKeyCommand) => boolean;
  needsFoil: (layer: FreeLayer) => boolean;
}

export const useFreeLayerCommands = (inputs: FreeLayerCommandInputs): FreeLayerCommands => {
  const { editor, focus, hasRoom, defaultFoil, logos, outlineOf, waitingLogo } = inputs;
  const { design, selected } = editor;

  const fitScaleOf = (widthMm: number, heightMm: number, share: number): number =>
    focus === null
      ? 1
      : Math.min(
          (focus.area.maxWidthMm * share) / widthMm,
          (focus.area.maxHeightMm * share) / heightMm,
        );

  const logoLayerOf = (printLogoId: number): NewFreeLayer | null => {
    const logo = logos.find((entry) => entry.printLogoId === printLogoId);
    const aspect = inputs.logoAspects.get(printLogoId);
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
    (inputs.unreadableLogos.has(waitingFor.printLogoId) ||
      (waitingFor.kind === 'vector' && defaultFoil === null));
  if (waitingLogo !== null && (waitingIsStuck || logoLayerOf(waitingLogo) !== null)) {
    inputs.setWaitingLogo(null);
    if (!(waitingIsStuck || placeLogo(waitingLogo))) {
      inputs.setPanel('logo');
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
    inputs.setPanel('layer');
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
    inputs.setPanel(null);
  };

  const addLogo = (printLogoId: number): void => {
    if (placeLogo(printLogoId)) {
      inputs.setPanel(null);
      return;
    }
    inputs.setWaitingLogo(printLogoId);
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

  const selectLayer = (id: string): void => {
    const layer = design.layers.find((entry) => entry.id === id);
    const layerSide = inputs.printAreas.find(
      (area) => area.printAreaId === layer?.printAreaId,
    )?.side;
    if (layer === undefined || layerSide === undefined) {
      return;
    }
    const switchesSide = layerSide !== inputs.side;
    inputs.showLayerArea(layerSide, layer.printAreaId);
    if (switchesSide) {
      inputs.refit();
    }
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

  return {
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
    selectLayer,
    runKey,
    needsFoil,
  };
};
