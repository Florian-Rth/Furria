import type { KkPlanBounds, KkPlanView, KkPlanViewportSize } from '@furria/ui/floor-plan-view';
import {
  DEFAULT_PLAN_VIEW,
  fitPlanView,
  PLAN_ROTATE_HANDLE,
  panPlanBy,
  planToScreen,
} from '@furria/ui/floor-plan-view';
import type { KkPlanPinchEvent, KkPlanPointerEvent } from '@furria/ui/KkFloorPlan';
import type { KkPlanFloatPlacement } from '@furria/ui/KkPlanTouch';
import { useRef, useState } from 'react';
import type { FreeLayer } from '../free-design';
import type { FreeAreaView } from '../free-design-view';
import type { FreeDesignEditor } from './use-free-design-editor';

const LAYER_TARGET = 'layer:';
const AREA_TARGET = 'area:';
const TAP_SLOP_PX = 6;
const FIT_PADDING_PX = 28;
const FLOAT_GAP_PX = 14;
const FLOAT_ROOM_PX = 64;
const SNAP_DEG = 4;
const QUARTER_TURN = 90;
const PINCH_REACH = 1.6;
const DEGREES_PER_RADIAN = 180 / Math.PI;

interface Point {
  x: number;
  y: number;
}

type Drag =
  | { mode: 'move'; layer: FreeLayer; from: Point; upm: number }
  | { mode: 'scale'; layer: FreeLayer; centre: Point; distance: number }
  | { mode: 'turn'; layer: FreeLayer; centre: Point; angle: number }
  | { mode: 'press'; areaId: number | null; screen: Point; last: Point; panning: boolean };

interface Pinch {
  layer: FreeLayer;
  upm: number;
  middle: Point;
  distance: number;
  angle: number;
}

export interface FreeSelectionBox {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  resizable: boolean;
}

export interface FreeFloatAnchor {
  x: number;
  y: number;
  placement: KkPlanFloatPlacement;
}

export interface FreeDesignCanvas {
  view: KkPlanView;
  setView: (view: KkPlanView) => void;
  setSize: (size: KkPlanViewportSize) => void;
  down: (event: KkPlanPointerEvent) => void;
  move: (event: KkPlanPointerEvent) => void;
  up: (event: KkPlanPointerEvent) => void;
  cancel: (event: KkPlanPointerEvent) => void;
  pinchStart: (event: KkPlanPinchEvent) => boolean;
  pinchMove: (event: KkPlanPinchEvent) => void;
  pinchEnd: () => void;
  selection: FreeSelectionBox | null;
  float: FreeFloatAnchor | null;
  refit: () => void;
}

export interface FreeDesignCanvasInput {
  editor: FreeDesignEditor;
  areas: readonly FreeAreaView[];
  focus: FreeAreaView | null;
  focusArea: (printAreaId: number) => void;
  isTouch: boolean;
}

const CONTEXT_SHARE = 0.35;
const TRAY_SHARE = 0.3;
const MIN_CONTEXT_UNITS = 40;
const TOUCH_RESIZE_MIN_PX = 110;

const boundsOf = (focus: FreeAreaView | null): KkPlanBounds => {
  if (focus === null) {
    return { minX: 0, minY: 0, maxX: 1000, maxY: 1000 };
  }
  const { x, y, width, height } = focus.frame;
  const margin = Math.max(Math.max(width, height) * CONTEXT_SHARE, MIN_CONTEXT_UNITS);
  const spanY = height + 2 * margin;

  return {
    minX: x - margin,
    minY: y - margin,
    maxX: x + width + margin,
    maxY: y + height + margin + spanY * TRAY_SHARE,
  };
};

const centreOf = (layer: FreeLayer, view: FreeAreaView): Point => ({
  x: view.frame.x + layer.cxMm * view.frame.unitsPerMm,
  y: view.frame.y + layer.cyMm * view.frame.unitsPerMm,
});

const angleOf = (from: Point, to: Point): number =>
  Math.atan2(to.y - from.y, to.x - from.x) * DEGREES_PER_RADIAN;

const distanceOf = (from: Point, to: Point): number => Math.hypot(to.x - from.x, to.y - from.y);

const middleOf = (pinch: KkPlanPinchEvent): Point => ({
  x: (pinch.first.x + pinch.second.x) / 2,
  y: (pinch.first.y + pinch.second.y) / 2,
});

const snappedOf = (degrees: number): number => {
  const nearest = Math.round(degrees / QUARTER_TURN) * QUARTER_TURN;

  return Math.abs(degrees - nearest) <= SNAP_DEG ? nearest : degrees;
};

const halfSpanOf = (layer: FreeLayer): Point => {
  const radians = layer.rotationDeg / DEGREES_PER_RADIAN;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));

  return {
    x: ((layer.widthMm * cos + layer.heightMm * sin) * layer.scale) / 2,
    y: ((layer.widthMm * sin + layer.heightMm * cos) * layer.scale) / 2,
  };
};

const targetIdOf = (event: KkPlanPointerEvent, prefix: string): string | null =>
  event.targetId?.startsWith(prefix) === true ? event.targetId.slice(prefix.length) : null;

export const useFreeDesignCanvas = (input: FreeDesignCanvasInput): FreeDesignCanvas => {
  const { editor, areas, focus } = input;
  const [ownView, setOwnView] = useState<KkPlanView | null>(null);
  const [size, setSize] = useState<KkPlanViewportSize>({ width: 0, height: 0 });
  const drag = useRef<Drag | null>(null);
  const pinch = useRef<Pinch | null>(null);
  const isMeasured = size.width > 0 && size.height > 0;
  const fitted = isMeasured
    ? fitPlanView(boundsOf(focus), size, FIT_PADDING_PX)
    : DEFAULT_PLAN_VIEW;
  const view = ownView ?? fitted;
  const viewOf = (layer: FreeLayer): FreeAreaView | undefined =>
    areas.find((entry) => entry.area.printAreaId === layer.printAreaId);
  const selected = editor.selected;
  const selectedView = selected === null ? undefined : viewOf(selected);

  const selectionOf = (): FreeSelectionBox | null => {
    if (selected === null || selectedView === undefined) {
      return null;
    }
    const width = selected.widthMm * selected.scale * selectedView.frame.unitsPerMm;
    const height = selected.heightMm * selected.scale * selectedView.frame.unitsPerMm;
    const shortSidePx = Math.min(width, height) * view.scale;

    return {
      ...centreOf(selected, selectedView),
      width,
      height,
      rotation: selected.rotationDeg,
      resizable: !input.isTouch || shortSidePx >= TOUCH_RESIZE_MIN_PX,
    };
  };

  const floatOf = (): FreeFloatAnchor | null => {
    if (selected === null || selectedView === undefined || !isMeasured) {
      return null;
    }
    const centre = centreOf(selected, selectedView);
    const half = halfSpanOf(selected);
    const upm = selectedView.frame.unitsPerMm;
    const top = planToScreen(view, size, { x: centre.x, y: centre.y - half.y * upm });
    const bottom = planToScreen(view, size, { x: centre.x, y: centre.y + half.y * upm });
    const above = top.y - FLOAT_GAP_PX > FLOAT_ROOM_PX;

    return {
      x: Math.min(Math.max(top.x, 0), size.width),
      y: above ? top.y - FLOAT_GAP_PX : Math.min(bottom.y + FLOAT_GAP_PX, size.height),
      placement: above ? 'above' : 'below',
    };
  };

  const pinView = (): void => {
    setOwnView(view);
  };

  const down = (event: KkPlanPointerEvent): void => {
    const point = { x: event.x, y: event.y };
    if (event.handleId !== null && selected !== null && selectedView !== undefined) {
      const centre = centreOf(selected, selectedView);
      drag.current =
        event.handleId === PLAN_ROTATE_HANDLE
          ? { mode: 'turn', layer: selected, centre, angle: angleOf(centre, point) }
          : { mode: 'scale', layer: selected, centre, distance: distanceOf(centre, point) };
      return;
    }
    const layerId = targetIdOf(event, LAYER_TARGET);
    const layer = editor.design.layers.find((entry) => entry.id === layerId);
    const layerView = layer === undefined ? undefined : viewOf(layer);
    if (layer !== undefined && layerView !== undefined) {
      pinView();
      editor.select(layer.id);
      input.focusArea(layer.printAreaId);
      drag.current = { mode: 'move', layer, from: point, upm: layerView.frame.unitsPerMm };
      return;
    }
    const areaId = targetIdOf(event, AREA_TARGET);
    const screen = { x: event.screenX, y: event.screenY };
    drag.current = {
      mode: 'press',
      areaId: areaId === null ? null : Number(areaId),
      screen,
      last: screen,
      panning: false,
    };
  };

  const move = (event: KkPlanPointerEvent): void => {
    const held = drag.current;
    if (held === null) {
      return;
    }
    const point = { x: event.x, y: event.y };
    switch (held.mode) {
      case 'move': {
        const { layer, from, upm } = held;
        editor.change(
          layer.id,
          (current) => ({
            ...current,
            cxMm: layer.cxMm + (point.x - from.x) / upm,
            cyMm: layer.cyMm + (point.y - from.y) / upm,
          }),
          `move:${layer.id}`,
        );
        return;
      }
      case 'scale': {
        const { layer, centre, distance } = held;
        const ratio = distance > 0 ? distanceOf(centre, point) / distance : 1;
        editor.change(
          layer.id,
          (current) => ({ ...current, scale: layer.scale * ratio }),
          `scale:${layer.id}`,
        );
        return;
      }
      case 'turn': {
        const { layer, centre, angle } = held;
        const turned = snappedOf(layer.rotationDeg + angleOf(centre, point) - angle);
        editor.change(
          layer.id,
          (current) => ({ ...current, rotationDeg: turned }),
          `turn:${layer.id}`,
        );
        return;
      }
      case 'press': {
        const screen = { x: event.screenX, y: event.screenY };
        if (!held.panning && distanceOf(held.screen, screen) <= TAP_SLOP_PX) {
          return;
        }
        setOwnView((current) =>
          panPlanBy(current ?? view, screen.x - held.last.x, screen.y - held.last.y),
        );
        drag.current = { ...held, last: screen, panning: true };
      }
    }
  };

  const up = (): void => {
    const held = drag.current;
    drag.current = null;
    editor.settle();
    if (held?.mode !== 'press' || held.panning) {
      return;
    }
    editor.select(null);
    if (held.areaId !== null && held.areaId !== focus?.area.printAreaId) {
      input.focusArea(held.areaId);
      setOwnView(null);
    }
  };

  const cancel = (): void => {
    drag.current = null;
    editor.settle();
  };

  const pinchStart = (event: KkPlanPinchEvent): boolean => {
    if (selected === null || selectedView === undefined) {
      return false;
    }
    const centre = centreOf(selected, selectedView);
    const half = halfSpanOf(selected);
    const upm = selectedView.frame.unitsPerMm;
    const reach = Math.max(half.x, half.y) * upm * PINCH_REACH;
    const middle = middleOf(event);
    if (distanceOf(centre, middle) > reach) {
      return false;
    }
    pinch.current = {
      layer: selected,
      upm,
      middle,
      distance: distanceOf(event.first, event.second),
      angle: angleOf(event.first, event.second),
    };

    return true;
  };

  const pinchMove = (event: KkPlanPinchEvent): void => {
    const held = pinch.current;
    if (held === null) {
      return;
    }
    const { layer } = held;
    const middle = middleOf(event);
    const ratio = held.distance > 0 ? distanceOf(event.first, event.second) / held.distance : 1;
    const turned = snappedOf(layer.rotationDeg + angleOf(event.first, event.second) - held.angle);
    editor.change(
      layer.id,
      (current) => ({
        ...current,
        cxMm: layer.cxMm + (middle.x - held.middle.x) / held.upm,
        cyMm: layer.cyMm + (middle.y - held.middle.y) / held.upm,
        scale: layer.scale * ratio,
        rotationDeg: turned,
      }),
      `pinch:${layer.id}`,
    );
  };

  const pinchEnd = (): void => {
    pinch.current = null;
    editor.settle();
  };

  return {
    view,
    setView: setOwnView,
    setSize,
    down,
    move,
    up,
    cancel,
    pinchStart,
    pinchMove,
    pinchEnd,
    selection: selectionOf(),
    float: floatOf(),
    refit: () => {
      setOwnView(null);
    },
  };
};
