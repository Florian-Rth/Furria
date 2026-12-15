export interface GarmentPaint {
  body: string;
  shade: string;
  deep: string;
  seam: string;
  trim: string;
}

interface Rgb {
  red: number;
  green: number;
  blue: number;
}

const SHORT_HEX = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i;
const LONG_HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const HEX_BASE = 16;
const CHANNEL_MAX = 255;
const MIDDLE_GREY: Rgb = { red: 128, green: 128, blue: 128 };
const BLACK: Rgb = { red: 0, green: 0, blue: 0 };
const WHITE: Rgb = { red: CHANNEL_MAX, green: CHANNEL_MAX, blue: CHANNEL_MAX };

const LIGHT_GARMENT = 0.62;
const SHADE_DEPTH = 0.14;
const DEEP_DEPTH = 0.34;
const LIGHT_TRIM_DEPTH = 0.62;
const DARK_TRIM_LIFT = 0.95;
const LIGHT_SEAM_ALPHA = 0.16;
const DARK_SEAM_ALPHA = 0.2;

const rgbOf = (hex: string): Rgb => {
  const long = LONG_HEX.exec(hex);

  if (long !== null) {
    return {
      red: Number.parseInt(long[1] ?? '80', HEX_BASE),
      green: Number.parseInt(long[2] ?? '80', HEX_BASE),
      blue: Number.parseInt(long[3] ?? '80', HEX_BASE),
    };
  }

  const short = SHORT_HEX.exec(hex);

  if (short !== null) {
    return {
      red: Number.parseInt(`${short[1]}${short[1]}`, HEX_BASE),
      green: Number.parseInt(`${short[2]}${short[2]}`, HEX_BASE),
      blue: Number.parseInt(`${short[3]}${short[3]}`, HEX_BASE),
    };
  }

  return MIDDLE_GREY;
};

const mix = (from: Rgb, to: Rgb, share: number): Rgb => ({
  red: Math.round(from.red + (to.red - from.red) * share),
  green: Math.round(from.green + (to.green - from.green) * share),
  blue: Math.round(from.blue + (to.blue - from.blue) * share),
});

const cssOf = ({ red, green, blue }: Rgb): string => `rgb(${red} ${green} ${blue})`;

const cssWithAlpha = ({ red, green, blue }: Rgb, alpha: number): string =>
  `rgb(${red} ${green} ${blue} / ${alpha})`;

const lightnessOf = ({ red, green, blue }: Rgb): number =>
  (0.2126 * red + 0.7152 * green + 0.0722 * blue) / CHANNEL_MAX;

export const garmentPaintOf = (hex: string): GarmentPaint => {
  const colour = rgbOf(hex);
  const isLight = lightnessOf(colour) > LIGHT_GARMENT;

  return {
    body: cssOf(colour),
    shade: cssOf(mix(colour, BLACK, SHADE_DEPTH)),
    deep: cssOf(mix(colour, BLACK, DEEP_DEPTH)),
    seam: isLight ? cssWithAlpha(BLACK, LIGHT_SEAM_ALPHA) : cssWithAlpha(WHITE, DARK_SEAM_ALPHA),
    trim: isLight
      ? cssOf(mix(colour, BLACK, LIGHT_TRIM_DEPTH))
      : cssOf(mix(colour, WHITE, DARK_TRIM_LIFT)),
  };
};
