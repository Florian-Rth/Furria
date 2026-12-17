import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC, KeyboardEvent, PointerEvent } from 'react';
import { redInk } from '../../../internal/red-ink';
import type {
  KkPrintBox,
  KkPrintRect,
  KkPrintRectGrip,
  KkPrintShift,
} from '../../print-stage-geometry';
import { PRINT_STAGE_UNITS, printAreaFrameOf, shiftPrintRect } from '../../print-stage-geometry';
import { usePrintRectDrag } from '../use-print-rect-drag';

const HANDLE_RADIUS = 22;
const HANDLE_HIT_RADIUS = 60;
const HANDLE_HIT_SHARE = 1 / 3;
const KEY_STEP = 0.005;
const KEY_SHIFTS: Record<string, KkPrintShift> = {
  ArrowLeft: { dx: -KEY_STEP, dy: 0 },
  ArrowRight: { dx: KEY_STEP, dy: 0 },
  ArrowUp: { dx: 0, dy: -KEY_STEP },
  ArrowDown: { dx: 0, dy: KEY_STEP },
};
const CORNERS: readonly Exclude<KkPrintRectGrip, 'move'>[] = ['nw', 'ne', 'se', 'sw'];
const FILL_OPACITY = 0.14;
const SELECTED_FILL_OPACITY = 0.24;

const areaPaint =
  (selected: boolean, movable: boolean) =>
  (theme: Theme): CSSObject => ({
    color: (theme.vars ?? theme).palette.text.primary,
    '& [data-kk-print-area-halo]': { stroke: (theme.vars ?? theme).palette.background.paper },
    cursor: movable ? 'move' : 'pointer',
    ...(selected ? redInk(theme) : {}),
    outline: 'none',
    '&:focus-visible rect[data-kk-print-area-edge]': { strokeWidth: 3 },
  });

const handlePaint = (theme: Theme): CSSObject => ({
  fill: (theme.vars ?? theme).palette.background.paper,
  stroke: 'currentColor',
  strokeWidth: 2,
});

const hitRadiusOf = (rect: KkPrintRect): number =>
  Math.min(
    HANDLE_HIT_RADIUS,
    Math.min(rect.width, rect.height) * PRINT_STAGE_UNITS * HANDLE_HIT_SHARE,
  );

const cornerOf = (rect: KkPrintRect, grip: Exclude<KkPrintRectGrip, 'move'>) => ({
  x: (grip === 'nw' || grip === 'sw' ? rect.left : rect.left + rect.width) * PRINT_STAGE_UNITS,
  y: (grip === 'nw' || grip === 'ne' ? rect.top : rect.top + rect.height) * PRINT_STAGE_UNITS,
});

interface KkPrintStageAreaProps {
  rect: KkPrintRect;
  label: string;
  selected?: boolean;
  filled?: boolean;
  printBox?: KkPrintBox;
  onSelect?: () => void;
  onChange?: (rect: KkPrintRect) => void;
}

export const KkPrintStageArea: FC<KkPrintStageAreaProps> = ({
  rect,
  label,
  selected = false,
  filled = true,
  printBox,
  onSelect,
  onChange,
}) => {
  const movable = selected && onChange !== undefined;
  const drag = usePrintRectDrag(rect, onChange);
  const hitRadius = hitRadiusOf(rect);
  const tint = selected ? SELECTED_FILL_OPACITY : FILL_OPACITY;
  const fillOpacity = filled ? tint : 0;
  const startMove = drag.start('move');
  const press = (event: PointerEvent<SVGElement>): void => {
    onSelect?.();
    startMove(event);
  };
  const pressKey = (event: KeyboardEvent<SVGGElement>): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect?.();
      return;
    }
    const shift = KEY_SHIFTS[event.key];
    if (shift === undefined || !movable) {
      return;
    }
    event.preventDefault();
    onChange(shiftPrintRect(rect, event.shiftKey ? 'se' : 'move', shift));
  };
  const frame =
    printBox === undefined
      ? null
      : printAreaFrameOf(rect, printBox.maxWidthMm, printBox.maxHeightMm);
  const box =
    frame === null ? null : (
      <rect
        x={frame.x}
        y={frame.y}
        width={frame.width}
        height={frame.height}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.5}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        pointerEvents="none"
      />
    );
  const handles = movable
    ? CORNERS.map((grip) => {
        const corner = cornerOf(rect, grip);

        return (
          <Box
            component="g"
            key={grip}
            data-kk-print-area-handle={grip}
            aria-hidden
            onPointerDown={drag.start(grip)}
            onPointerMove={drag.move}
            onPointerUp={drag.end}
            onPointerCancel={drag.end}
            sx={{ cursor: grip === 'nw' || grip === 'se' ? 'nwse-resize' : 'nesw-resize' }}
          >
            <circle cx={corner.x} cy={corner.y} r={hitRadius} fill="transparent" />
            <Box
              component="circle"
              cx={corner.x}
              cy={corner.y}
              r={HANDLE_RADIUS}
              vectorEffect="non-scaling-stroke"
              sx={handlePaint}
            />
          </Box>
        );
      })
    : null;
  const interactive = onSelect !== undefined || onChange !== undefined;

  return (
    <Box
      component="g"
      role={interactive ? 'button' : 'img'}
      aria-label={label}
      aria-pressed={interactive ? selected : undefined}
      tabIndex={interactive ? 0 : undefined}
      data-kk-print-area
      data-selected={selected}
      onKeyDown={pressKey}
      sx={areaPaint(selected, movable)}
    >
      <rect
        data-kk-print-area-halo
        x={rect.left * PRINT_STAGE_UNITS}
        y={rect.top * PRINT_STAGE_UNITS}
        width={rect.width * PRINT_STAGE_UNITS}
        height={rect.height * PRINT_STAGE_UNITS}
        fill="none"
        strokeWidth={5}
        vectorEffect="non-scaling-stroke"
        pointerEvents="none"
      />
      <rect
        data-kk-print-area-edge
        x={rect.left * PRINT_STAGE_UNITS}
        y={rect.top * PRINT_STAGE_UNITS}
        width={rect.width * PRINT_STAGE_UNITS}
        height={rect.height * PRINT_STAGE_UNITS}
        fill="currentColor"
        fillOpacity={fillOpacity}
        stroke="currentColor"
        strokeWidth={2}
        strokeDasharray={selected ? undefined : '6 4'}
        vectorEffect="non-scaling-stroke"
        onPointerDown={press}
        onPointerMove={drag.move}
        onPointerUp={drag.end}
        onPointerCancel={drag.end}
      />
      {box}
      {handles}
    </Box>
  );
};
