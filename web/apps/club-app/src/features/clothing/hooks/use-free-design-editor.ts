import { useState } from 'react';
import type { PlanHistory } from '@/features/hall-plan/plan-history';
import {
  canRedo,
  canUndo,
  commit,
  createHistory,
  endCoalescing,
  redo,
  undo,
} from '@/features/hall-plan/plan-history';
import type { FreeDesign, FreeLayer, RestackDirection } from '../free-design';
import { clampPlacement, EMPTY_FREE_DESIGN, restackedLayers } from '../free-design';
import type { PrintArea } from '../print-schemas';

export type NewFreeLayer = FreeLayer extends infer Layer
  ? Layer extends FreeLayer
    ? Omit<Layer, 'id'>
    : never
  : never;

export interface FreeDesignEditor {
  design: FreeDesign;
  selected: FreeLayer | null;
  select: (id: string | null) => void;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  add: (layer: NewFreeLayer) => void;
  change: (id: string, recipe: (layer: FreeLayer) => FreeLayer, coalesceKey: string | null) => void;
  settle: () => void;
  remove: (id: string) => void;
  removeWhere: (drops: (layer: FreeLayer) => boolean) => void;
  restack: (id: string, direction: RestackDirection) => void;
  load: (design: FreeDesign) => void;
}

const sameLayer = (left: FreeLayer, right: FreeLayer): boolean => {
  const leftEntries = Object.entries(left);
  const rightValues = new Map(Object.entries(right));

  return (
    leftEntries.length === rightValues.size &&
    leftEntries.every(
      ([key, value]) => rightValues.has(key) && Object.is(value, rightValues.get(key)),
    )
  );
};

const layerNumberOf = (id: string): number => Number(id.replace('layer-', ''));

const clampedIn = <Layer extends FreeLayer | NewFreeLayer>(
  layer: Layer,
  areas: readonly PrintArea[],
): Layer => {
  const area = areas.find((entry) => entry.printAreaId === layer.printAreaId);
  if (area === undefined) {
    return layer;
  }

  return {
    ...layer,
    ...clampPlacement(layer, layer, { widthMm: area.maxWidthMm, heightMm: area.maxHeightMm }),
  };
};

export const useFreeDesignEditor = (areas: readonly PrintArea[]): FreeDesignEditor => {
  const [history, setHistory] = useState<PlanHistory<FreeDesign>>(() =>
    createHistory(EMPTY_FREE_DESIGN),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const design = history.present;
  const selected = design.layers.find((layer) => layer.id === selectedId) ?? null;

  const apply = (
    next: (present: FreeDesign) => FreeDesign,
    coalesceKey: string | null = null,
  ): void => {
    setHistory((current) => commit(current, next(current.present), coalesceKey));
  };

  const relayer = (
    present: FreeDesign,
    layers: (current: readonly FreeLayer[]) => readonly FreeLayer[],
  ): FreeDesign => {
    const next = layers(present.layers);

    return next.length === present.layers.length &&
      next.every((layer, index) => layer === present.layers[index])
      ? present
      : { ...present, layers: next };
  };

  return {
    design,
    selected,
    select: setSelectedId,
    canUndo: canUndo(history),
    canRedo: canRedo(history),
    undo: () => {
      setHistory(undo);
    },
    redo: () => {
      setHistory(redo);
    },
    add: (layer) => {
      const planned = `layer-${design.nextId}`;
      apply((present) => {
        const id = present.layers.some((entry) => entry.id === planned)
          ? `layer-${present.nextId}`
          : planned;

        return {
          layers: [...present.layers, { ...clampedIn(layer, areas), id }],
          nextId: Math.max(present.nextId, layerNumberOf(id)) + 1,
        };
      });
      setSelectedId(planned);
    },
    change: (id, recipe, coalesceKey) => {
      apply(
        (present) =>
          relayer(present, (layers) =>
            layers.map((layer) => {
              if (layer.id !== id) {
                return layer;
              }
              const next = clampedIn(recipe(layer), areas);

              return sameLayer(layer, next) ? layer : next;
            }),
          ),
        coalesceKey,
      );
    },
    settle: () => {
      setHistory(endCoalescing);
    },
    remove: (id) => {
      apply((present) => relayer(present, (layers) => layers.filter((layer) => layer.id !== id)));
    },
    removeWhere: (drops) => {
      apply((present) => relayer(present, (layers) => layers.filter((layer) => !drops(layer))));
    },
    load: (loaded) => {
      setHistory(createHistory(loaded));
      setSelectedId(null);
    },
    restack: (id, direction) => {
      apply((present) => relayer(present, (layers) => restackedLayers(layers, id, direction)));
    },
  };
};
