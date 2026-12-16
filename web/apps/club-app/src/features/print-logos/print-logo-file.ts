import {
  LOGO_NAME_MAX,
  LOGO_SVG_MAX_BYTES,
  LOGO_TOO_LARGE,
  LOGO_WRONG_TYPE,
} from './print-logo-copy';

export type LogoFileKind = 'vector' | 'raster';

const RASTER_TYPES: ReadonlySet<string> = new Set(['image/png', 'image/jpeg', 'image/webp']);
const SVG_TYPE = 'image/svg+xml';
const SVG_SUFFIX = '.svg';
const EXTENSION = /\.[^.]+$/;

export const logoFileKindOf = (file: File): LogoFileKind | null => {
  if (file.type === SVG_TYPE || file.name.toLowerCase().endsWith(SVG_SUFFIX)) {
    return 'vector';
  }

  return RASTER_TYPES.has(file.type) ? 'raster' : null;
};

export const logoFileRejectionOf = (file: File): string | null => {
  const kind = logoFileKindOf(file);

  if (kind === null) {
    return LOGO_WRONG_TYPE;
  }

  return kind === 'vector' && file.size > LOGO_SVG_MAX_BYTES ? LOGO_TOO_LARGE : null;
};

export const logoNameOf = (typed: string, file: File): string => {
  const name = typed.trim() === '' ? file.name.replace(EXTENSION, '') : typed.trim();

  return name.slice(0, LOGO_NAME_MAX);
};

export const svgSourceOf = (markup: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
