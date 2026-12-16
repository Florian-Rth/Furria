import type { RefCallback } from 'react';
import { useState } from 'react';
import type { PinSectionId } from '../pin-sections';
import { useDarkroomDocument } from './use-darkroom-document';

export const FALLBACK_REVEAL_ATTRIBUTE = 'data-fallback-reveal';
export const FALLBACK_SECTION_ATTRIBUTE = 'data-fallback-section';

const SHOWN = 'shown';
const ROOT_MARGIN = '0px 0px -12% 0px';

const resumeTo = (element: HTMLElement, resumeAt: PinSectionId | null): void => {
  const target =
    resumeAt === null
      ? null
      : element.querySelector(`[${FALLBACK_SECTION_ATTRIBUTE}="${resumeAt}"]`);
  if (target === null) {
    window.scrollTo(0, 0);
    return;
  }
  target.scrollIntoView({ block: 'start' });
};

export const useFallbackReveal = (resumeAt: PinSectionId | null): RefCallback<HTMLDivElement> => {
  useDarkroomDocument();
  const [ref] = useState(
    (): RefCallback<HTMLDivElement> => (element) => {
      if (element === null) {
        return undefined;
      }
      resumeTo(element, resumeAt);
      if (typeof IntersectionObserver !== 'function') {
        return undefined;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.target instanceof HTMLElement) {
              entry.target.setAttribute(FALLBACK_REVEAL_ATTRIBUTE, SHOWN);
              observer.unobserve(entry.target);
            }
          }
        },
        { rootMargin: ROOT_MARGIN },
      );
      for (const target of element.querySelectorAll(`[${FALLBACK_REVEAL_ATTRIBUTE}]`)) {
        observer.observe(target);
      }
      return () => observer.disconnect();
    },
  );
  return ref;
};
