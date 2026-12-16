import { useEffect, useState } from 'react';
import type { PrintLogo } from '@/features/print-logos/schemas';
import { pixelAspectOf, svgAspectOf } from '../logo-box';

type Measured = ReadonlyMap<string, number | null>;

const NO_MEASURES: Measured = new Map();
const measuring = new Map<number, Promise<number | null>>();
const PAIR = ' ';
const LIST = '\n';

const rasterSourceOf = (logo: PrintLogo): string | null =>
  logo.svgMarkup === null ? (logo.image?.mediumUrl ?? null) : null;

const measure = (src: string): Promise<number | null> =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      resolve(pixelAspectOf(image.naturalWidth, image.naturalHeight));
    };
    image.onerror = () => {
      resolve(null);
    };
    image.src = src;
  });

const measureOnce = (printLogoId: number, src: string): Promise<number | null> => {
  const held = measuring.get(printLogoId);
  if (held !== undefined) {
    return held;
  }
  const started = measure(src).then((aspect) => {
    if (aspect === null) {
      measuring.delete(printLogoId);
    }
    return aspect;
  });
  measuring.set(printLogoId, started);

  return started;
};

export interface LogoReadings {
  aspects: ReadonlyMap<number, number>;
  unreadable: ReadonlySet<number>;
  isRead: boolean;
}

export const useLogoReadings = (logos: readonly PrintLogo[]): LogoReadings => {
  const [measured, setMeasured] = useState<Measured>(NO_MEASURES);
  const unmeasured = logos
    .flatMap((logo) => {
      const src = rasterSourceOf(logo);
      return src === null || measured.has(src) ? [] : [`${logo.printLogoId}${PAIR}${src}`];
    })
    .join(LIST);

  useEffect(() => {
    if (unmeasured === '') {
      return;
    }
    let live = true;
    for (const pair of unmeasured.split(LIST)) {
      const split = pair.indexOf(PAIR);
      const printLogoId = Number(pair.slice(0, split));
      const src = pair.slice(split + 1);
      void measureOnce(printLogoId, src).then((aspect) => {
        if (live) {
          setMeasured((current) => new Map([...current, [src, aspect]]));
        }
      });
    }

    return () => {
      live = false;
    };
  }, [unmeasured]);

  const aspectOf = (logo: PrintLogo): number | undefined => {
    if (logo.svgMarkup !== null) {
      return svgAspectOf(logo.svgMarkup) ?? undefined;
    }

    const src = rasterSourceOf(logo);

    return src === null ? undefined : (measured.get(src) ?? undefined);
  };

  const aspects = new Map<number, number>();
  const unreadable = new Set<number>();
  for (const logo of logos) {
    const aspect = aspectOf(logo);
    if (aspect !== undefined) {
      aspects.set(logo.printLogoId, aspect);
    }
    const src = rasterSourceOf(logo);
    if (src !== null && measured.get(src) === null) {
      unreadable.add(logo.printLogoId);
    }
  }

  return { aspects, unreadable, isRead: unmeasured === '' };
};
