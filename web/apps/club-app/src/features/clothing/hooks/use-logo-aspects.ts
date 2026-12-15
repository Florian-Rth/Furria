import { useEffect, useState } from 'react';
import type { PrintLogo } from '@/features/manage-clothing/print-schemas';
import { pixelAspectOf, svgAspectOf } from '../logo-box';

type Measured = ReadonlyMap<number, number | null>;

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
}

export const useLogoReadings = (logos: readonly PrintLogo[]): LogoReadings => {
  const [measured, setMeasured] = useState<Measured>(NO_MEASURES);
  const unmeasured = logos
    .flatMap((logo) => {
      const src = rasterSourceOf(logo);
      return src === null || measured.has(logo.printLogoId)
        ? []
        : [`${logo.printLogoId}${PAIR}${src}`];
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
      void measureOnce(printLogoId, pair.slice(split + 1)).then((aspect) => {
        if (live) {
          setMeasured((current) => new Map([...current, [printLogoId, aspect]]));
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

    return measured.get(logo.printLogoId) ?? undefined;
  };

  const aspects = new Map<number, number>();
  const unreadable = new Set<number>();
  for (const logo of logos) {
    const aspect = aspectOf(logo);
    if (aspect !== undefined) {
      aspects.set(logo.printLogoId, aspect);
    }
    if (rasterSourceOf(logo) !== null && measured.get(logo.printLogoId) === null) {
      unreadable.add(logo.printLogoId);
    }
  }

  return { aspects, unreadable };
};
