import type { KkGarmentSide } from '@furria/ui/garment-silhouette';
import type { KkScreenActionBar } from '@furria/ui/screen-declaration';
import { useLayoutEffect, useRef, useState } from 'react';
import { usePlanTouchMode } from '@/features/hall-plan/use-plan-touch-mode';
import type { PrintLogoUpload } from '@/features/print-logos/hooks/use-print-logo-upload';
import type { ClothingLoad } from '../clothing-load';
import { clothingLoadOf, missingLoadOf } from '../clothing-load';
import { foilNameOf } from '../design-garment';
import {
  designTextsOfFree,
  freeDesignDataOf,
  layersInArea,
  MAX_LAYERS_PER_AREA,
} from '../free-design';
import { EMPTY_TEXT_CONTEXT, START_DESIGN_CONTEXT } from '../free-design-copy';
import type {
  FreeDesignActions,
  FreeDesignPanels,
  FreeDesignStage,
  FreePanel,
} from '../free-design-types';
import type { FreeAreaView } from '../free-design-view';
import { areaViewOf, contrastingFoilOf } from '../free-design-view';
import type { OutlinedText } from '../free-text-outline';
import { outlinedTextOf } from '../free-text-outline';
import { PLOT_FONTS } from '../plot-fonts';
import type { PlotFont } from '../print-schemas';
import type { ClothingShopArticle } from '../schemas';
import { LOGO_PENDING_CONTEXT } from '../template-copy';
import { useClothingCart } from './use-clothing-cart';
import { useDesignCheckout } from './use-design-checkout';
import { useDesignGarment } from './use-design-garment';
import { useDesignLogos } from './use-design-logos';
import { useFreeDesignCanvas } from './use-free-design-canvas';
import { useFreeDesignEditor } from './use-free-design-editor';
import { useFreeDesignKeyboard } from './use-free-design-keyboard';
import { useFreeDesignRestore } from './use-free-design-restore';
import { useFreeDesignView } from './use-free-design-view';
import { useFreeLayerCommands } from './use-free-layer-commands';
import type { OwnLogoHide } from './use-own-logo-hide';
import { usePlotFaces } from './use-plot-faces';
import { useRestoreNotice } from './use-restore-notice';

const SIDES: readonly KkGarmentSide[] = ['front', 'back'];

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

const offersFreeDesign = (article: ClothingShopArticle | null): boolean =>
  article !== null &&
  article.kind === 'sale' &&
  article.isPersonalisationOffered &&
  article.printAreas.length > 0;

const useStableActions = (handlers: FreeDesignActions): FreeDesignActions => {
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
    dismissRestoreNotice: () => latest.current.dismissRestoreNotice(),
  }));

  return actions;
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

  const offered = offersFreeDesign(article);
  const printAreas = offered && article !== null ? article.printAreas : [];
  const areaViews = printAreas.map(areaViewOf);
  const foils = article?.foils ?? [];
  const defaultFoil = contrastingFoilOf(foils, colourHex);
  const editor = useFreeDesignEditor(printAreas);
  const { design, selected } = editor;
  const outlineOf = (font: PlotFont, text: string): OutlinedText | null | undefined =>
    outlinedTextOf(plotFaces.faces, font, text);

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
  const sideViews: FreeAreaView[] = areaViews.filter((view) => view.area.side === side);
  const focus =
    sideViews.find((view) => view.area.printAreaId === pickedArea) ?? sideViews[0] ?? null;
  const canvas = useFreeDesignCanvas({
    editor,
    areas: sideViews,
    focus,
    focusArea: setPickedArea,
    isTouch: touchMode.isTouch,
  });
  const hasRoom =
    focus !== null &&
    layersInArea(design.layers, focus.area.printAreaId).length < MAX_LAYERS_PER_AREA;
  const showLayerArea = (layerSide: KkGarmentSide, printAreaId: number): void => {
    setPickedSide(layerSide);
    setPickedArea(printAreaId);
  };

  const restore = useFreeDesignRestore({
    redoDesign,
    offered,
    printAreas,
    foils,
    defaultFoil,
    logos,
    unreadableLogos: designLogos.unreadable,
    logosSettled: designLogos.isSettled && designLogos.isRead,
    logosFailed: designLogos.isFailed,
    outlineOf,
    load: editor.load,
    showArea: (area) => showLayerArea(area.side, area.printAreaId),
  });

  const restoreNotice = useRestoreNotice(restore.losses);

  const commands = useFreeLayerCommands({
    editor,
    printAreas,
    focus,
    hasRoom,
    side,
    defaultFoil,
    logos,
    logoAspects: designLogos.aspects,
    unreadableLogos: designLogos.unreadable,
    outlineOf,
    waitingLogo,
    setWaitingLogo,
    setPanel,
    showLayerArea,
    refit: canvas.refit,
  });
  useFreeDesignKeyboard(!touchMode.isTouch && offered, commands.runKey, editor.settle);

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

  const actions = useStableActions({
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
    addText: commands.addText,
    addShape: commands.addShape,
    addLogo: commands.addLogo,
    setText: commands.setText,
    setFont: commands.setFont,
    setFoil: commands.setFoil,
    scaleBy: commands.scaleBy,
    turnBy: commands.turnBy,
    removeSelected: commands.removeSelected,
    restack: editor.restack,
    remove: editor.remove,
    selectLayer: commands.selectLayer,
    focusLayer: (id) => {
      if (id !== selected?.id) {
        commands.selectLayer(id);
      }
    },
    undo: editor.undo,
    redo: editor.redo,
    retryQuote: checkout.retryQuote,
    retryFonts: plotFaces.retry,
    chooseLogoFile: designLogos.upload.chooseFile,
    askLogoHide: designLogos.logoHide.ask,
    foilNameOf: (plotFoilId) => foilNameOf(foils, plotFoilId),
    dismissRestoreNotice: restoreNotice.dismiss,
  });

  const view = useFreeDesignView({
    article: offered ? article : null,
    isTouch: touchMode.isTouch,
    canvas,
    design,
    selected,
    canUndo: editor.canUndo,
    canRedo: editor.canRedo,
    printAreas,
    sideViews,
    focus,
    side,
    sides,
    panel,
    hasRoom,
    defaultFoil,
    foils,
    logos,
    logoChoices: designLogos.choicesOf(defaultFoil !== null),
    uploadRejection: designLogos.upload.rejection,
    uploading: designLogos.upload.uploading,
    needsFoil: commands.needsFoil,
    garment,
    quote: checkout,
    fontsFailed: plotFaces.failed,
    restoreNotice: restoreNotice.notice,
  });

  const loadOf = (): ClothingLoad => {
    if (garment.articleId === null) {
      return missingLoadOf(garment.query);
    }
    const load = clothingLoadOf(garment.query);
    const awaitsRestore =
      redoDesign !== null && offered && !restore.isRestored && !plotFaces.failed;

    return load.state === 'ready' && awaitsRestore ? { ...load, state: 'loading' } : load;
  };

  return {
    load: loadOf(),
    article: offered ? article : null,
    isTouch: touchMode.isTouch,
    stage: view.stage,
    panels: view.panels,
    actions,
    logoHide: designLogos.logoHide,
    upload: designLogos.upload,
    action: checkout.action,
    isRedo: redoLine !== null,
  };
};
