import type { FC } from 'react';
import { lazy, Suspense } from 'react';
import type { PinEngine } from '../engine/pin-engine';
import { loadExploreView } from './pin-explore-loader';

const LazyExploreView = lazy(() =>
  loadExploreView().then((module) => ({ default: module.PinExploreView })),
);

interface PinExploreLazyProps {
  engine: PinEngine;
}

export const PinExploreLazy: FC<PinExploreLazyProps> = ({ engine }) => (
  <Suspense fallback={null}>
    <LazyExploreView engine={engine} />
  </Suspense>
);
