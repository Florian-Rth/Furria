import type { FreeShape } from './free-design';
import type { MmSize } from './slot-fit';

export interface ShapeOutline extends MmSize {
  pathData: string;
}

export const FREE_SHAPES: readonly FreeShape[] = ['rectangle', 'circle', 'star', 'heart'];

const SIDE_MM = 100;
const CIRCLE_HANDLE = 0.5522847498;
const STAR_POINTS = 5;
const STAR_INNER_SHARE = 0.382;
const DECIMALS = 3;

interface Point {
  x: number;
  y: number;
}

const numberOf = (value: number): string => String(Number(value.toFixed(DECIMALS)));

const pointOf = ({ x, y }: Point): string => `${numberOf(x)} ${numberOf(y)}`;

const polygonOf = (points: readonly Point[]): ShapeOutline => {
  const minX = Math.min(...points.map(({ x }) => x));
  const minY = Math.min(...points.map(({ y }) => y));
  const moved = points.map(({ x, y }) => ({ x: x - minX, y: y - minY }));
  const [first, ...rest] = moved;
  const lines = rest.map((point) => `L${pointOf(point)}`).join('');

  return {
    pathData: first === undefined ? '' : `M${pointOf(first)}${lines}Z`,
    widthMm: Math.max(...moved.map(({ x }) => x)),
    heightMm: Math.max(...moved.map(({ y }) => y)),
  };
};

const rectangleOf = (): ShapeOutline =>
  polygonOf([
    { x: 0, y: 0 },
    { x: SIDE_MM, y: 0 },
    { x: SIDE_MM, y: SIDE_MM * 0.6 },
    { x: 0, y: SIDE_MM * 0.6 },
  ]);

const circleOf = (): ShapeOutline => {
  const r = SIDE_MM / 2;
  const k = r * CIRCLE_HANDLE;
  const c = r;
  const d = [
    `M${pointOf({ x: c + r, y: c })}`,
    `C${pointOf({ x: c + r, y: c + k })} ${pointOf({ x: c + k, y: c + r })} ${pointOf({ x: c, y: c + r })}`,
    `C${pointOf({ x: c - k, y: c + r })} ${pointOf({ x: c - r, y: c + k })} ${pointOf({ x: c - r, y: c })}`,
    `C${pointOf({ x: c - r, y: c - k })} ${pointOf({ x: c - k, y: c - r })} ${pointOf({ x: c, y: c - r })}`,
    `C${pointOf({ x: c + k, y: c - r })} ${pointOf({ x: c + r, y: c - k })} ${pointOf({ x: c + r, y: c })}`,
    'Z',
  ].join('');

  return { pathData: d, widthMm: SIDE_MM, heightMm: SIDE_MM };
};

const starOf = (): ShapeOutline => {
  const outer = SIDE_MM / 2;
  const inner = outer * STAR_INNER_SHARE;
  const points = Array.from({ length: STAR_POINTS * 2 }, (_, index) => {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (index * Math.PI) / STAR_POINTS;

    return { x: outer + radius * Math.cos(angle), y: outer + radius * Math.sin(angle) };
  });

  return polygonOf(points);
};

const HEART_PATH =
  'M50 90C20 70 0 50 0 28C0 12 12 0 27 0C38 0 46 6 50 15C54 6 62 0 73 0C88 0 100 12 100 28C100 50 80 70 50 90Z';

const heartOf = (): ShapeOutline => ({ pathData: HEART_PATH, widthMm: SIDE_MM, heightMm: 90 });

const OUTLINES: Record<FreeShape, () => ShapeOutline> = {
  rectangle: rectangleOf,
  circle: circleOf,
  star: starOf,
  heart: heartOf,
};

export const shapeOutlineOf = (shape: FreeShape): ShapeOutline => OUTLINES[shape]();
