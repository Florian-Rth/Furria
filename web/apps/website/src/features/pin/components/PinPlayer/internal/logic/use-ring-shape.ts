import type { RefCallback } from 'react';
import { useState } from 'react';

export const useRingShape = (): RefCallback<SVGSVGElement> => {
  const [ref] = useState(
    (): RefCallback<SVGSVGElement> => (element) => {
      if (element === null) {
        return undefined;
      }
      const write = (): void => {
        const rect = element.querySelector('rect');
        if (rect === null) {
          return;
        }
        const stroke = Number.parseFloat(getComputedStyle(rect).strokeWidth) || 0;
        const box = element.getBoundingClientRect();
        const width = Math.max(0, box.width - stroke);
        const height = Math.max(0, box.height - stroke);
        const radius = String(height / 2);
        rect.setAttribute('x', String(stroke / 2));
        rect.setAttribute('y', String(stroke / 2));
        rect.setAttribute('width', String(width));
        rect.setAttribute('height', String(height));
        rect.setAttribute('rx', radius);
        rect.setAttribute('ry', radius);
      };
      const observer = new ResizeObserver(write);
      observer.observe(element);
      write();
      return () => {
        observer.disconnect();
      };
    },
  );
  return ref;
};
