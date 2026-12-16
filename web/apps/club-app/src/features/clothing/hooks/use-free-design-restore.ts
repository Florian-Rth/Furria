import { useState } from 'react';
import type { PrintLogo } from '@/features/print-logos/schemas';
import type { RestoreLoss, RestoreLossReason } from '../design-restore';
import type { ClothingDesignData, ClothingDesignLayer, ClothingShopFoil } from '../design-schemas';
import type { FreeDesign, FreeLayer } from '../free-design';
import { pathExtentOf, placementOfWire } from '../free-design';
import { FREE_SHAPES, shapeOutlineOf } from '../free-shapes';
import type { OutlinedText } from '../free-text-outline';
import type { PlotFont, PrintArea } from '../print-schemas';
import { restoreNoticeOf } from '../template-copy';

export interface FreeDesignRestoreInputs {
  redoDesign: ClothingDesignData | null;
  offered: boolean;
  printAreas: readonly PrintArea[];
  foils: readonly ClothingShopFoil[];
  defaultFoil: number | null;
  logos: readonly PrintLogo[];
  unreadableLogos: ReadonlySet<number>;
  logosSettled: boolean;
  logosFailed: boolean;
  outlineOf: (font: PlotFont, text: string) => OutlinedText | null | undefined;
  load: (design: FreeDesign) => void;
  showArea: (area: PrintArea) => void;
}

export interface FreeDesignRestore {
  isRestored: boolean;
  notice: string | null;
}

interface LayerRestore {
  layer: FreeLayer | null;
  loss: RestoreLossReason | null;
}

interface DesignRestore {
  design: FreeDesign;
  losses: RestoreLoss[];
}

const AWAITS_OUTLINE = 'awaitsOutline';

type LayerOutcome = LayerRestore | typeof AWAITS_OUTLINE;

const kept = (layer: FreeLayer, loss: RestoreLossReason | null): LayerRestore => ({
  layer,
  loss,
});

const lost = (loss: RestoreLossReason): LayerRestore => ({ layer: null, loss });

const designOfRestored = (restored: readonly FreeLayer[]): FreeDesign => {
  const layers = restored.map((layer, index) => ({ ...layer, id: `layer-${index + 1}` }));

  return { layers, nextId: layers.length + 1 };
};

export const useFreeDesignRestore = (inputs: FreeDesignRestoreInputs): FreeDesignRestore => {
  const { redoDesign, printAreas, foils, defaultFoil, logos, outlineOf } = inputs;
  const [isRestored, setRestored] = useState(false);
  const [losses, setLosses] = useState<readonly RestoreLoss[]>([]);

  const usableLogoOf = (printLogoId: number | null): PrintLogo | undefined =>
    logos.find(
      (logo) =>
        logo.printLogoId === printLogoId &&
        !logo.isPending &&
        !inputs.unreadableLogos.has(logo.printLogoId),
    );

  const restoredFoilOf = (plotFoilId: number | null): number | null =>
    foils.some((foil) => foil.plotFoilId === plotFoilId) ? plotFoilId : defaultFoil;

  const foilLossOf = (wire: ClothingDesignLayer, inkFoil: number | null): 'foil' | null =>
    wire.plotFoilId !== null && wire.plotFoilId !== inkFoil ? 'foil' : null;

  const restoredLogoOf = (
    wire: ClothingDesignLayer,
    printAreaId: number,
    inkFoil: number | null,
  ): LayerRestore => {
    const logo = usableLogoOf(wire.printLogoId);
    if (logo === undefined) {
      return lost(inputs.logosFailed ? 'logoUnloaded' : 'logo');
    }
    if (
      wire.boxWidthMm === null ||
      wire.boxHeightMm === null ||
      (logo.kind === 'vector' && inkFoil === null)
    ) {
      return lost('dropped');
    }
    const size = { widthMm: wire.boxWidthMm, heightMm: wire.boxHeightMm };
    const isVector = logo.kind === 'vector';

    return kept(
      {
        id: '',
        printAreaId,
        ...size,
        ...placementOfWire(wire, size),
        plotFoilId: isVector ? inkFoil : null,
        kind: 'logo',
        printLogoId: logo.printLogoId,
      },
      isVector ? foilLossOf(wire, inkFoil) : null,
    );
  };

  const restoredShapeOf = (
    wire: ClothingDesignLayer,
    printAreaId: number,
    inkFoil: number,
  ): LayerRestore => {
    const shape = FREE_SHAPES.find((entry) => shapeOutlineOf(entry).pathData === wire.pathData);
    if (shape === undefined) {
      return lost('dropped');
    }
    const outline = shapeOutlineOf(shape);
    const size = { widthMm: outline.widthMm, heightMm: outline.heightMm };

    return kept(
      {
        id: '',
        printAreaId,
        plotFoilId: inkFoil,
        ...size,
        ...placementOfWire(wire, size),
        kind: 'shape',
        shape,
        pathData: outline.pathData,
      },
      foilLossOf(wire, inkFoil),
    );
  };

  const restoredTextOf = (
    wire: ClothingDesignLayer,
    printAreaId: number,
    inkFoil: number,
  ): LayerOutcome => {
    if (wire.text === null || wire.fontKey === null) {
      return lost('dropped');
    }
    const outlined = outlineOf(wire.fontKey, wire.text);
    if (outlined === undefined) {
      return AWAITS_OUTLINE;
    }
    if (outlined === null) {
      return lost('dropped');
    }
    const stored = wire.pathData === null ? null : pathExtentOf(wire.pathData);
    const fresh = pathExtentOf(outlined.pathData);
    const sizeRatio =
      stored === null || fresh === null || fresh.widthMm <= 0 ? 1 : stored.widthMm / fresh.widthMm;
    const size = { widthMm: outlined.widthMm, heightMm: outlined.heightMm };
    const placement = placementOfWire({ ...wire, scale: wire.scale * sizeRatio }, size);

    return kept(
      {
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
      },
      foilLossOf(wire, inkFoil),
    );
  };

  const restoredLayerOf = (wire: ClothingDesignLayer, printAreaId: number): LayerOutcome => {
    const inkFoil = restoredFoilOf(wire.plotFoilId);
    if (!printAreas.some((area) => area.printAreaId === printAreaId)) {
      return lost('area');
    }
    if (wire.kind === 'logo') {
      return restoredLogoOf(wire, printAreaId, inkFoil);
    }
    if (inkFoil === null) {
      return lost('dropped');
    }

    return wire.kind === 'shape'
      ? restoredShapeOf(wire, printAreaId, inkFoil)
      : restoredTextOf(wire, printAreaId, inkFoil);
  };

  const restoredOf = (data: ClothingDesignData): DesignRestore | null => {
    const outcomes = data.areas.flatMap((area) =>
      area.layers.map((wire) => ({ wire, outcome: restoredLayerOf(wire, area.printAreaId) })),
    );
    const settled = outcomes.flatMap(({ wire, outcome }) =>
      outcome === AWAITS_OUTLINE ? [] : [{ wire, restore: outcome }],
    );
    if (settled.length < outcomes.length) {
      return null;
    }

    return {
      design: designOfRestored(
        settled.flatMap(({ restore }) => (restore.layer === null ? [] : [restore.layer])),
      ),
      losses: settled.flatMap(({ wire, restore }) =>
        restore.loss === null ? [] : [{ kind: wire.kind, text: wire.text, reason: restore.loss }],
      ),
    };
  };

  if (!isRestored && redoDesign !== null && inputs.offered && inputs.logosSettled) {
    const restored = restoredOf(redoDesign);
    if (restored !== null) {
      const firstArea = printAreas.find(
        (area) => area.printAreaId === restored.design.layers[0]?.printAreaId,
      );
      setRestored(true);
      setLosses(restored.losses);
      inputs.load(restored.design);
      if (firstArea !== undefined) {
        inputs.showArea(firstArea);
      }
    }
  }

  return { isRestored, notice: losses.length === 0 ? null : restoreNoticeOf(losses) };
};
