import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RGFormat,
  UnsignedByteType,
} from 'three';

export interface MonumentGlyph {
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  advance: number;
  cellWidth: number;
}

export interface MonumentAtlas {
  texture: DataTexture;
  glyph: (char: string) => MonumentGlyph | undefined;
  digitHeight: () => number;
  rowHeight: () => number;
  pad: () => number;
  ready: () => boolean;
  whenReady: (run: () => void) => () => void;
}

const GLYPHS = '0123456789,.';
const FONT_PX = 300;
const FONT = `400 ${FONT_PX}px Anton, sans-serif`;
const ATLAS_WIDTH = 2048;
const PAD = 30;
const BEVEL_BLUR = 14;
const SHADOW_SHIFT = 10000;

let shared: MonumentAtlas | null = null;

const drawAtlas = (
  glyphs: Map<string, MonumentGlyph>,
): { data: Uint8Array; height: number; digitHeight: number; rowHeight: number } | null => {
  const probe = document.createElement('canvas').getContext('2d');
  if (probe === null) {
    return null;
  }
  probe.font = FONT;
  const digits = probe.measureText('0123456789');
  const comma = probe.measureText(',');
  const ascent = Math.ceil(digits.actualBoundingBoxAscent);
  const descent = Math.ceil(
    Math.max(digits.actualBoundingBoxDescent, comma.actualBoundingBoxDescent),
  );
  const rowHeight = ascent + descent + 2 * PAD;
  const cells: { char: string; width: number; x: number; row: number }[] = [];
  let x = 0;
  let row = 0;
  for (const char of GLYPHS) {
    const width = Math.ceil(probe.measureText(char).width);
    const cell = width + 2 * PAD;
    if (x + cell > ATLAS_WIDTH) {
      x = 0;
      row += 1;
    }
    cells.push({ char, width, x, row });
    x += cell;
  }
  const height = (row + 1) * rowHeight;
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_WIDTH;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (context === null) {
    return null;
  }
  context.fillStyle = '#000';
  context.fillRect(0, 0, ATLAS_WIDTH, height);
  context.font = FONT;
  context.textBaseline = 'alphabetic';
  context.globalCompositeOperation = 'lighter';
  for (const cell of cells) {
    const baseline = cell.row * rowHeight + PAD + ascent;
    context.save();
    context.shadowColor = '#00ff00';
    context.shadowBlur = BEVEL_BLUR;
    context.shadowOffsetX = SHADOW_SHIFT;
    context.fillStyle = '#000';
    context.fillText(cell.char, cell.x + PAD - SHADOW_SHIFT, baseline);
    context.restore();
    context.fillStyle = '#ff0000';
    context.fillText(cell.char, cell.x + PAD, baseline);
    glyphs.set(cell.char, {
      u0: cell.x / ATLAS_WIDTH,
      u1: (cell.x + cell.width + 2 * PAD) / ATLAS_WIDTH,
      v0: 1 - ((cell.row + 1) * rowHeight) / height,
      v1: 1 - (cell.row * rowHeight) / height,
      advance: cell.width,
      cellWidth: cell.width + 2 * PAD,
    });
  }
  const pixels = context.getImageData(0, 0, ATLAS_WIDTH, height).data;
  const data = new Uint8Array(ATLAS_WIDTH * height * 2);
  for (let y = 0; y < height; y += 1) {
    const source = (height - 1 - y) * ATLAS_WIDTH * 4;
    const target = y * ATLAS_WIDTH * 2;
    for (let column = 0; column < ATLAS_WIDTH; column += 1) {
      data[target + column * 2] = pixels[source + column * 4] ?? 0;
      data[target + column * 2 + 1] = pixels[source + column * 4 + 1] ?? 0;
    }
  }
  return { data, height, digitHeight: ascent, rowHeight };
};

const createAtlas = (): MonumentAtlas => {
  const glyphs = new Map<string, MonumentGlyph>();
  const texture = new DataTexture(new Uint8Array([0, 0]), 1, 1, RGFormat, UnsignedByteType);
  texture.colorSpace = NoColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  const listeners = new Set<() => void>();
  let ready = false;
  let digitHeight = 1;
  let rowHeight = 1;

  void document.fonts
    .load(FONT)
    .then(() => {
      const drawn = drawAtlas(glyphs);
      if (drawn === null) {
        return;
      }
      texture.dispose();
      texture.image = { data: drawn.data, width: ATLAS_WIDTH, height: drawn.height };
      texture.needsUpdate = true;
      digitHeight = drawn.digitHeight;
      rowHeight = drawn.rowHeight;
      ready = true;
      for (const listener of listeners) {
        listener();
      }
      listeners.clear();
    })
    .catch(() => {});

  return {
    texture,
    glyph: (char) => glyphs.get(char),
    digitHeight: () => digitHeight,
    rowHeight: () => rowHeight,
    pad: () => PAD,
    ready: () => ready,
    whenReady: (run) => {
      if (ready) {
        run();
        return () => {};
      }
      listeners.add(run);
      return () => {
        listeners.delete(run);
      };
    },
  };
};

export const monumentAtlas = (): MonumentAtlas => {
  shared ??= createAtlas();
  return shared;
};
