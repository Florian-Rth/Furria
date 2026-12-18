import type { RefCallback } from 'react';

const AREA_SELECTOR = '[data-kk-print-area]';

const holdOnArea = (event: TouchEvent): void => {
  if (event.target instanceof Element && event.target.closest(AREA_SELECTOR) !== null) {
    event.preventDefault();
  }
};

const holdAreaTouches: RefCallback<SVGSVGElement> = (node) => {
  if (node === null) {
    return undefined;
  }
  node.addEventListener('touchstart', holdOnArea, { passive: false });

  return () => {
    node.removeEventListener('touchstart', holdOnArea);
  };
};

export const areaTouchHoldRef = (editable: boolean): RefCallback<SVGSVGElement> | undefined =>
  editable ? holdAreaTouches : undefined;
