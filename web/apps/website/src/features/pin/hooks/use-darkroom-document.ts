import { KK_DARK_SCHEME_ATTRIBUTE } from '@furria/ui/theme';
import { useLayoutEffect } from 'react';
import { DARKROOM_BOOT_ID, DARKROOM_COLOR, DARKROOM_VIEWPORT } from '@/lib/seo/darkroom-shell';

const THEME_COLOR_SELECTOR = 'meta[name="theme-color"]';
const VIEWPORT_SELECTOR = 'meta[name="viewport"]';

export const useDarkroomDocument = (): void => {
  useLayoutEffect(() => {
    const html = document.documentElement;
    const { body } = document;
    const existing = document.head.querySelector(THEME_COLOR_SELECTOR);
    const meta = existing ?? document.head.appendChild(document.createElement('meta'));
    const viewport = document.head.querySelector(VIEWPORT_SELECTOR);
    const previous = {
      htmlBackground: html.style.backgroundColor,
      bodyBackground: body.style.backgroundColor,
      colorScheme: html.style.colorScheme,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverscroll: body.style.overscrollBehavior,
      themeColor: meta.getAttribute('content'),
      viewport: viewport?.getAttribute('content') ?? null,
      darkScheme: html.hasAttribute(KK_DARK_SCHEME_ATTRIBUTE),
    };
    html.setAttribute(KK_DARK_SCHEME_ATTRIBUTE, '');
    viewport?.setAttribute('content', DARKROOM_VIEWPORT);
    meta.setAttribute('name', 'theme-color');
    meta.setAttribute('content', DARKROOM_COLOR);
    html.style.backgroundColor = DARKROOM_COLOR;
    body.style.backgroundColor = DARKROOM_COLOR;
    html.style.colorScheme = 'dark';
    html.style.overscrollBehavior = 'none';
    body.style.overscrollBehavior = 'none';
    document.getElementById(DARKROOM_BOOT_ID)?.remove();

    return () => {
      if (previous.viewport !== null) {
        viewport?.setAttribute('content', previous.viewport);
      }
      if (!previous.darkScheme) {
        html.removeAttribute(KK_DARK_SCHEME_ATTRIBUTE);
      }
      html.style.backgroundColor = previous.htmlBackground;
      body.style.backgroundColor = previous.bodyBackground;
      html.style.colorScheme = previous.colorScheme;
      html.style.overscrollBehavior = previous.htmlOverscroll;
      body.style.overscrollBehavior = previous.bodyOverscroll;
      if (previous.themeColor === null) {
        meta.remove();
      } else {
        meta.setAttribute('content', previous.themeColor);
      }
    };
  }, []);
};
