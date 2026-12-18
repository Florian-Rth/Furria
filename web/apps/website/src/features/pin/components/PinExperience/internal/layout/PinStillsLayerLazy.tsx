import type { FC } from 'react';
import { lazy, Suspense } from 'react';

const LazyStillsLayer = lazy(() =>
  import('./PinStillsLayer').then((module) => ({ default: module.PinStillsLayer })),
);

export const PinStillsLayerLazy: FC = () => (
  <Suspense fallback={null}>
    <LazyStillsLayer />
  </Suspense>
);
