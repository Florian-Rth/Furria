import type { ClothingDesignData, DesignLayerKind } from './design-schemas';

export type RestoreLossReason = 'area' | 'logo' | 'logoUnloaded' | 'foil' | 'dropped';

export interface RestoreLoss {
  kind: DesignLayerKind;
  text: string | null;
  reason: RestoreLossReason;
}

export interface RestoreBasis {
  areaIds: ReadonlySet<number>;
  foilIds: ReadonlySet<number>;
  logoIds: ReadonlySet<number>;
  logosFailed: boolean;
}

const reasonOf = (
  layer: ClothingDesignData['areas'][number]['layers'][number],
  printAreaId: number,
  basis: RestoreBasis,
): RestoreLossReason | null => {
  if (!basis.areaIds.has(printAreaId)) {
    return 'area';
  }
  if (
    layer.kind === 'logo' &&
    (layer.printLogoId === null || !basis.logoIds.has(layer.printLogoId))
  ) {
    return basis.logosFailed ? 'logoUnloaded' : 'logo';
  }

  return layer.plotFoilId !== null && !basis.foilIds.has(layer.plotFoilId) ? 'foil' : null;
};

export const restoreLossesOf = (data: ClothingDesignData, basis: RestoreBasis): RestoreLoss[] =>
  data.areas.flatMap((area) =>
    area.layers.flatMap((layer) => {
      const reason = reasonOf(layer, area.printAreaId, basis);

      return reason === null ? [] : [{ kind: layer.kind, text: layer.text, reason }];
    }),
  );
