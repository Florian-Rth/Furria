import { KK_DESKTOP_BREAKPOINT } from '@furria/ui/theme';
import { kkTokens } from '@furria/ui/tokens';

export const DARKROOM_BOOT_ID = 'darkroom-boot';
export const DARKROOM_COLOR = '#000000';
export const FIXED_THEME_COLOR_ATTRIBUTE = 'data-fixed-theme-color';
export const DARKROOM_TRACK_WIDTH = { xs: '56vw', md: '28vw' } as const;
export const DARKROOM_VIEWPORT = 'width=device-width, initial-scale=1.0, viewport-fit=cover';

const THEME_COLOR_META = /<meta name="theme-color"[^>]*>/;
const COLOR_SCHEME_META = /<meta name="color-scheme"[^>]*>/;
const VIEWPORT_META = /<meta name="viewport"[^>]*>/;
const IMAGE_PRELOAD = /\s*<link rel="preload" as="image"[^>]*>/g;
const ROOT_DIV = '<div id="root"></div>';
const HEAD_END = '</head>';

const darkroomStyle = (): string => {
  const track = kkTokens.color.dark.line;
  return [
    `html,body{background:${DARKROOM_COLOR};margin:0}`,
    `#${DARKROOM_BOOT_ID}{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:${DARKROOM_COLOR};z-index:10}`,
    `#${DARKROOM_BOOT_ID}>span{display:block;width:${DARKROOM_TRACK_WIDTH.xs};height:${kkTokens.line.hair}px;background:${track}}`,
    `@media (min-width:${KK_DESKTOP_BREAKPOINT}px){#${DARKROOM_BOOT_ID}>span{width:${DARKROOM_TRACK_WIDTH.md}}}`,
  ].join('');
};

const replaceOnce = (html: string, search: RegExp | string, replacement: string): string => {
  const next = html.replace(search, replacement);
  if (next === html) {
    throw new Error(`Darkroom shell could not place ${String(search)}.`);
  }
  return next;
};

export const darkroomShellOf = (html: string): string => {
  const withThemeColor = replaceOnce(
    html,
    THEME_COLOR_META,
    `<meta name="theme-color" content="${DARKROOM_COLOR}" ${FIXED_THEME_COLOR_ATTRIBUTE} />`,
  );
  const withScheme = replaceOnce(
    withThemeColor,
    COLOR_SCHEME_META,
    '<meta name="color-scheme" content="dark" />',
  );
  const withViewport = replaceOnce(
    withScheme,
    VIEWPORT_META,
    `<meta name="viewport" content="${DARKROOM_VIEWPORT}" />`,
  );
  const withoutPreloads = withViewport.replace(IMAGE_PRELOAD, '');
  const withStyle = replaceOnce(
    withoutPreloads,
    HEAD_END,
    `  <style>${darkroomStyle()}</style>\n  ${HEAD_END}`,
  );
  return replaceOnce(
    withStyle,
    ROOT_DIV,
    `${ROOT_DIV}\n    <div id="${DARKROOM_BOOT_ID}" aria-hidden="true"><span></span></div>`,
  );
};
