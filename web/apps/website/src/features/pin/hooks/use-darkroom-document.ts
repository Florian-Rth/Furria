import { useLayoutEffect } from 'react';
import { DARKROOM_BOOT_ID, DARKROOM_COLOR } from '@/lib/seo/darkroom-shell';

const THEME_COLOR_SELECTOR = 'meta[name="theme-color"]';

export const useDarkroomDocument = (): void => {
  useLayoutEffect(() => {
    const html = document.documentElement;
    const { body } = document;
    const existing = document.head.querySelector(THEME_COLOR_SELECTOR);
    const meta = existing ?? document.head.appendChild(document.createElement('meta'));
    const previous = {
      htmlBackground: html.style.backgroundColor,
      bodyBackground: body.style.backgroundColor,
      colorScheme: html.style.colorScheme,
      themeColor: meta.getAttribute('content'),
    };
    meta.setAttribute('name', 'theme-color');
    meta.setAttribute('content', DARKROOM_COLOR);
    html.style.backgroundColor = DARKROOM_COLOR;
    body.style.backgroundColor = DARKROOM_COLOR;
    html.style.colorScheme = 'dark';
    document.getElementById(DARKROOM_BOOT_ID)?.remove();

    return () => {
      html.style.backgroundColor = previous.htmlBackground;
      body.style.backgroundColor = previous.bodyBackground;
      html.style.colorScheme = previous.colorScheme;
      if (previous.themeColor === null) {
        meta.remove();
      } else {
        meta.setAttribute('content', previous.themeColor);
      }
    };
  }, []);
};
