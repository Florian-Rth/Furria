import type { PointerEvent } from 'react';
import { useRef } from 'react';
import type { KkPrintRect, KkPrintRectGrip } from '../print-stage-geometry';
import { shiftPrintRect } from '../print-stage-geometry';

interface DragStart {
  grip: KkPrintRectGrip;
  rect: KkPrintRect;
  clientX: number;
  clientY: number;
  stageWidth: number;
  stageHeight: number;
}

export interface PrintRectDrag {
  start: (grip: KkPrintRectGrip) => (event: PointerEvent<SVGElement>) => void;
  move: (event: PointerEvent<SVGElement>) => void;
  end: (event: PointerEvent<SVGElement>) => void;
}

export const usePrintRectDrag = (
  rect: KkPrintRect,
  onChange: ((rect: KkPrintRect) => void) | undefined,
): PrintRectDrag => {
  const drag = useRef<DragStart | null>(null);

  const start =
    (grip: KkPrintRectGrip) =>
    (event: PointerEvent<SVGElement>): void => {
      const stage = event.currentTarget.ownerSVGElement?.getBoundingClientRect();

      if (onChange === undefined || stage === undefined || stage.width === 0) {
        return;
      }
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = {
        grip,
        rect,
        clientX: event.clientX,
        clientY: event.clientY,
        stageWidth: stage.width,
        stageHeight: stage.height,
      };
    };

  const move = (event: PointerEvent<SVGElement>): void => {
    const held = drag.current;

    if (held === null || onChange === undefined) {
      return;
    }
    onChange(
      shiftPrintRect(held.rect, held.grip, {
        dx: (event.clientX - held.clientX) / held.stageWidth,
        dy: (event.clientY - held.clientY) / held.stageHeight,
      }),
    );
  };

  const end = (event: PointerEvent<SVGElement>): void => {
    if (drag.current === null) {
      return;
    }
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return { start, move, end };
};
