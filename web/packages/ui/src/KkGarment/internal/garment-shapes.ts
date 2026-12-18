import type { KkGarmentSide, KkGarmentSilhouette } from '../garment-silhouette';

export type GarmentRole =
  | 'shadow'
  | 'body'
  | 'shade'
  | 'deep'
  | 'seam'
  | 'stitch'
  | 'trim'
  | 'trimLine'
  | 'gold'
  | 'goldLine';

export interface GarmentShape {
  d: string;
  role: GarmentRole;
  width?: number;
}

type GarmentDrawing = readonly GarmentShape[];

const shadow = (cx: number, cy: number, rx: number, ry: number): GarmentShape => ({
  d: `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`,
  role: 'shadow',
});

const dot = (cx: number, cy: number, r: number): string =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

const TOP_SHADOW = shadow(60, 109, 36, 4.5);

const LONG_SLEEVES: readonly GarmentShape[] = [
  { d: 'M40 30 27 37Q20 42 18 56L14 86 26 88 32 58 36 50Z', role: 'shade' },
  { d: 'M80 30 93 37Q100 42 102 56L106 86 94 88 88 58 84 50Z', role: 'shade' },
  { d: 'M14 86 26 88 25 94 13 92ZM106 86 94 88 95 94 107 92Z', role: 'deep' },
];

const ARMHOLES: GarmentShape = { d: 'M36 50 40 30M84 50 80 30', role: 'seam' };

const HOODIE_BODY: readonly GarmentShape[] = [
  ...LONG_SLEEVES,
  { d: 'M40 30Q60 24 80 30L84 50 86 96Q60 99 34 96L36 50Z', role: 'body' },
  { d: 'M34 96Q60 99 86 96V103Q60 106 34 103Z', role: 'shade' },
  ARMHOLES,
];

const hoodieFront: GarmentDrawing = [
  TOP_SHADOW,
  ...HOODIE_BODY,
  { d: 'M44 74H76L80 94H40Z', role: 'seam' },
  { d: 'M42 31Q40 12 60 10 80 12 78 31 70 38 60 38 50 38 42 31Z', role: 'shade' },
  { d: 'M48 30Q48 17 60 16 72 17 72 30 66 35 60 35 54 35 48 30Z', role: 'deep' },
  { d: 'M55 36 54 55M65 36 66 55', role: 'trimLine', width: 1.4 },
  { d: `${dot(54, 56, 1.2)}${dot(66, 56, 1.2)}`, role: 'trim' },
];

const hoodieBack: GarmentDrawing = [
  TOP_SHADOW,
  ...HOODIE_BODY,
  { d: 'M42 34Q37 10 60 8 83 10 78 34Q60 42 42 34Z', role: 'shade' },
  { d: 'M60 9V39', role: 'seam' },
];

const TEE_SLEEVES: GarmentShape = {
  d: 'M42 24 28 29 14 48 27 57 36 48ZM78 24 92 29 106 48 93 57 84 48Z',
  role: 'shade',
};

const TEE_HEMS: GarmentShape = { d: 'M17 45 29 54M103 45 91 54', role: 'seam' };

const teeFront: GarmentDrawing = [
  TOP_SHADOW,
  TEE_SLEEVES,
  TEE_HEMS,
  { d: 'M42 24Q51 31 60 31 69 31 78 24L84 32 86 100Q60 103 34 100L36 32Z', role: 'body' },
  { d: 'M46 23Q60 20 74 23 60 26 46 23Z', role: 'deep' },
  { d: 'M42 24Q51 31 60 31 69 31 78 24 69 28 60 28 51 28 42 24Z', role: 'shade' },
  { d: 'M36 96Q60 99 84 96', role: 'seam' },
];

const teeBack: GarmentDrawing = [
  TOP_SHADOW,
  TEE_SLEEVES,
  TEE_HEMS,
  { d: 'M42 24Q51 27 60 27 69 27 78 24L84 32 86 100Q60 103 34 100L36 32Z', role: 'body' },
  { d: 'M42 24Q51 27 60 27 69 27 78 24 69 25.6 60 25.6 51 25.6 42 24Z', role: 'shade' },
  { d: 'M36 96Q60 99 84 96', role: 'seam' },
];

const poloFront: GarmentDrawing = [
  ...teeFront,
  { d: 'M57 30V52H63V30', role: 'seam' },
  { d: `${dot(60, 38, 1.3)}${dot(60, 45, 1.3)}`, role: 'trim' },
  { d: 'M43 22 60 30 52 41ZM77 22 60 30 68 41Z', role: 'shade' },
];

const poloBack: GarmentDrawing = [
  ...teeBack,
  { d: 'M42 23Q60 18 78 23L77 28Q60 24 43 28Z', role: 'shade' },
];

const SHELL_BODY: readonly GarmentShape[] = [
  ...LONG_SLEEVES,
  { d: 'M40 30Q60 26 80 30L84 50 86 100Q60 103 34 100L36 50Z', role: 'body' },
  ARMHOLES,
];

const softshellFront: GarmentDrawing = [
  TOP_SHADOW,
  ...SHELL_BODY,
  { d: 'M35 68Q60 72 85 68', role: 'seam' },
  { d: 'M46 30V19Q60 14 74 19V30Q60 34 46 30Z', role: 'shade' },
  { d: 'M60 17V102', role: 'trimLine', width: 1.3 },
  { d: 'M41 56 51 48M79 56 69 48', role: 'trimLine', width: 1.1 },
];

const softshellBack: GarmentDrawing = [
  TOP_SHADOW,
  ...SHELL_BODY,
  { d: 'M37 46Q60 50 83 46', role: 'seam' },
  { d: 'M46 30V19Q60 15 74 19V30Q60 33 46 30Z', role: 'shade' },
];

const JACKET_BODY: readonly GarmentShape[] = [
  { d: 'M40 30 27 37Q20 42 18 56L15 84 26 86 32 58 36 50Z', role: 'body' },
  { d: 'M80 30 93 37Q100 42 102 56L105 84 94 86 88 58 84 50Z', role: 'body' },
  { d: 'M15 84 26 86 25 94 14 92ZM105 84 94 86 95 94 106 92Z', role: 'shade' },
  { d: 'M17 87 25 88.4M103 87 95 88.4', role: 'seam' },
  { d: 'M40 30Q60 26 80 30L84 50 85 95Q60 98 35 95L36 50Z', role: 'body' },
  { d: 'M35 95Q60 98 85 95V103Q60 106 35 103Z', role: 'shade' },
  { d: 'M37 98.4Q60 101.4 83 98.4', role: 'seam' },
  ARMHOLES,
];

const jacketFront: GarmentDrawing = [
  TOP_SHADOW,
  ...JACKET_BODY,
  { d: 'M43 72 47 88M77 72 73 88', role: 'seam' },
  { d: 'M46 31Q46 22 60 21 74 22 74 31 60 34 46 31Z', role: 'shade' },
  { d: 'M60 24V103', role: 'trimLine', width: 1.3 },
];

const jacketBack: GarmentDrawing = [
  TOP_SHADOW,
  ...JACKET_BODY,
  { d: 'M37 46Q60 50 83 46', role: 'seam' },
  { d: 'M46 31Q46 23 60 22 74 23 74 31 60 33 46 31Z', role: 'shade' },
];

const UNIFORM_BODY: readonly GarmentShape[] = [
  { d: 'M40 30 27 37Q20 42 18 56L14 86 26 88 32 58 36 50Z', role: 'shade' },
  { d: 'M80 30 93 37Q100 42 102 56L106 86 94 88 88 58 84 50Z', role: 'shade' },
  { d: 'M14 86 26 88 25 94 13 92ZM106 86 94 88 95 94 107 92Z', role: 'trim' },
  { d: 'M40 30Q60 26 80 30L84 50 86 96 60 104 34 96 36 50Z', role: 'body' },
  { d: 'M34 96 60 104 86 96', role: 'trimLine', width: 2 },
  ARMHOLES,
];

const UNIFORM_EPAULETTES: readonly GarmentShape[] = [
  { d: 'M29 35Q39 27 48 31L46 38Q38 36 31 41ZM91 35Q81 27 72 31L74 38Q82 36 89 41Z', role: 'gold' },
  {
    d: 'M32 41v4M35.5 39.5v4M39 38.5v4M42.5 38v4M88 41v4M84.5 39.5v4M81 38.5v4M77.5 38v4',
    role: 'goldLine',
    width: 1,
  },
];

const uniformJacketFront: GarmentDrawing = [
  TOP_SHADOW,
  ...UNIFORM_BODY,
  { d: 'M60 30V103', role: 'seam' },
  {
    d: `${dot(54, 46, 1.6)}${dot(54, 58, 1.6)}${dot(54, 70, 1.6)}${dot(54, 82, 1.6)}${dot(66, 46, 1.6)}${dot(66, 58, 1.6)}${dot(66, 70, 1.6)}${dot(66, 82, 1.6)}`,
    role: 'gold',
  },
  { d: 'M46 30V20Q60 15 74 20V30Q60 34 46 30Z', role: 'trim' },
  ...UNIFORM_EPAULETTES,
];

const uniformJacketBack: GarmentDrawing = [
  TOP_SHADOW,
  ...UNIFORM_BODY,
  { d: 'M60 32V102M37 46Q60 50 83 46', role: 'seam' },
  { d: 'M46 30V20Q60 16 74 20V30Q60 33 46 30Z', role: 'trim' },
  ...UNIFORM_EPAULETTES,
];

const TROUSER_LEGS: readonly GarmentShape[] = [
  shadow(60, 108, 34, 4),
  { d: 'M35 26H85L90 102H66L60 46 54 102H30Z', role: 'body' },
  { d: 'M30 98H54V103H30ZM66 98H90V103H66Z', role: 'shade' },
  { d: 'M34 17H86V26H34Z', role: 'shade' },
  { d: 'M42 17V26M54 17V26M66 17V26M78 17V26', role: 'seam' },
];

const trousersFront: GarmentDrawing = [
  ...TROUSER_LEGS,
  { d: 'M60 26V44', role: 'seam' },
  { d: 'M37 27Q45 34 47 26M83 27Q75 34 73 26', role: 'seam' },
  { d: 'M44 52 42 97M76 52 78 97', role: 'seam' },
  { d: dot(60, 21.5, 1.5), role: 'trim' },
];

const trousersBack: GarmentDrawing = [
  ...TROUSER_LEGS,
  { d: 'M60 26V46', role: 'seam' },
  { d: 'M40 33H52V43H40ZM68 33H80V43H68Z', role: 'seam' },
];

const beanie: GarmentDrawing = [
  shadow(60, 101, 34, 4),
  { d: 'M30 74Q28 30 60 28 92 30 90 74Z', role: 'body' },
  { d: 'M45 72Q42 45 52 31M60 72V29M75 72Q78 45 68 31', role: 'seam' },
  {
    d: 'M32 68H88A6 6 0 0 1 94 74V90A6 6 0 0 1 88 96H32A6 6 0 0 1 26 90V74A6 6 0 0 1 32 68Z',
    role: 'shade',
  },
  {
    d: 'M34 71v22M40 71v22M46 71v22M52 71v22M58 71v22M64 71v22M70 71v22M76 71v22M82 71v22M88 71v20',
    role: 'seam',
  },
];

const capFront: GarmentDrawing = [
  shadow(60, 94, 34, 3.5),
  { d: 'M30 72Q29 34 60 31 91 34 90 72Z', role: 'body' },
  { d: 'M60 33V71M45 36Q38 52 40 71M75 36Q82 52 80 71', role: 'seam' },
  { d: dot(60, 32, 2.6), role: 'shade' },
  { d: 'M27 71Q60 64 93 71 97 79 89 85Q60 77 31 85 23 79 27 71Z', role: 'shade' },
  { d: 'M31 77Q60 70 89 77', role: 'stitch' },
];

const capBack: GarmentDrawing = [
  shadow(60, 84, 36, 3.5),
  { d: 'M22 74Q60 66 98 74 94 80 60 80 26 80 22 74Z', role: 'deep' },
  { d: 'M28 72Q28 34 60 32 92 34 92 72Z', role: 'body' },
  { d: 'M60 34V58M44 37Q38 52 40 70M76 37Q82 52 80 70', role: 'seam' },
  { d: dot(60, 33, 2.6), role: 'shade' },
  { d: 'M48 72Q48 58 60 58 72 58 72 72Z', role: 'deep' },
  { d: 'M47 67H73V71H47Z', role: 'shade' },
];

const HAT_PLUME: readonly GarmentShape[] = [
  { d: 'M60 42Q45 27 53 9 63 23 64 42Z', role: 'trim' },
  { d: 'M58 40Q53 28 54 15', role: 'seam' },
];

const HAT_CROWN: readonly GarmentShape[] = [
  { d: 'M36 72Q36 40 60 38 84 40 84 72Z', role: 'body' },
  { d: 'M37 64Q60 57 83 64', role: 'goldLine', width: 3 },
];

const HAT_BRIM: GarmentShape = {
  d: 'M14 70Q28 52 46 62 60 50 74 62 92 52 106 70 90 90 60 86 30 90 14 70Z',
  role: 'shade',
};

const HAT_BRIM_EDGE: GarmentShape = {
  d: 'M14 70Q28 52 46 62 60 50 74 62 92 52 106 70 90 90 60 86 30 90 14 70Z',
  role: 'trimLine',
  width: 2,
};

const hatFront: GarmentDrawing = [
  shadow(60, 97, 40, 4),
  ...HAT_PLUME,
  ...HAT_CROWN,
  HAT_BRIM,
  HAT_BRIM_EDGE,
  { d: dot(60, 70, 7), role: 'gold' },
  { d: dot(60, 70, 3.4), role: 'trim' },
];

const hatBack: GarmentDrawing = [
  shadow(60, 97, 40, 4),
  ...HAT_PLUME,
  ...HAT_CROWN,
  HAT_BRIM,
  HAT_BRIM_EDGE,
];

const scarf: GarmentDrawing = [
  shadow(60, 109, 28, 4),
  { d: 'M62 36H82V92H62Z', role: 'shade' },
  { d: 'M62 52h20v7H62zM62 68h20v7H62z', role: 'trim' },
  { d: 'M65 92v7M69 92v7M73 92v7M77 92v7M81 92v6', role: 'trimLine', width: 1.4 },
  { d: 'M34 30Q60 16 86 30L84 40Q60 28 36 40Z', role: 'body' },
  { d: 'M38 36H58V98H38Z', role: 'body' },
  { d: 'M38 48h20v7H38zM38 64h20v7H38zM38 80h20v7H38z', role: 'trim' },
  { d: 'M40 98v7M44 98v7M48 98v7M52 98v7M56 98v7', role: 'trimLine', width: 1.4 },
  {
    d: 'M40 30H56A5 5 0 0 1 61 35V38A5 5 0 0 1 56 43H40A5 5 0 0 1 35 38V35A5 5 0 0 1 40 30Z',
    role: 'shade',
  },
];

export const GARMENT_DRAWINGS: Record<
  KkGarmentSilhouette,
  Record<KkGarmentSide, GarmentDrawing>
> = {
  hoodie: { front: hoodieFront, back: hoodieBack },
  tShirt: { front: teeFront, back: teeBack },
  polo: { front: poloFront, back: poloBack },
  softshell: { front: softshellFront, back: softshellBack },
  jacket: { front: jacketFront, back: jacketBack },
  uniformJacket: { front: uniformJacketFront, back: uniformJacketBack },
  trousers: { front: trousersFront, back: trousersBack },
  beanie: { front: beanie, back: beanie },
  cap: { front: capFront, back: capBack },
  hat: { front: hatFront, back: hatBack },
  scarf: { front: scarf, back: scarf },
};
