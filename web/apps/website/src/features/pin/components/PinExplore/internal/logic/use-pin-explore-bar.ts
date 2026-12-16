import { useState } from 'react';
import type { PinExploreView } from '../../../../engine/explore-rig';
import { PIN_EXPLORE_COPY } from '../../../../pin-content';
import { usePinExploreEngine } from './pin-explore-context';

const VIEWS: readonly PinExploreView[] = ['gold', 'xray', 'parts'];
const DEFAULT_SLIDER = 0.5;
const COARSE_POINTER = '(pointer: coarse)';

const LAID_FROM = 0.75;

const sliderTextOf = (value: number): string =>
  value >= LAID_FROM ? PIN_EXPLORE_COPY.partsLaid : PIN_EXPLORE_COPY.partsApart;

const isView = (id: string): id is PinExploreView => VIEWS.some((view) => view === id);

const CAPTIONS: Record<PinExploreView, string | null> = {
  gold: null,
  xray: PIN_EXPLORE_COPY.xrayCaption,
  parts: PIN_EXPLORE_COPY.partsCaption,
};

const hintOf = (): string =>
  typeof window.matchMedia === 'function' && window.matchMedia(COARSE_POINTER).matches
    ? PIN_EXPLORE_COPY.hintTouch
    : PIN_EXPLORE_COPY.hintPointer;

export interface PinExploreBarState {
  view: PinExploreView;
  slider: number;
  caption: string | null;
  hint: string;
  showSlider: boolean;
  choose: (id: string) => void;
  slide: (event: Event, value: number | number[]) => void;
  sliderText: (value: number) => string;
}

export const usePinExploreBar = (): PinExploreBarState => {
  const engine = usePinExploreEngine();
  const [view, setView] = useState<PinExploreView>('gold');
  const [slider, setSlider] = useState(DEFAULT_SLIDER);
  const [hint] = useState(hintOf);

  const choose = (id: string): void => {
    if (!isView(id)) {
      return;
    }
    setView(id);
    engine.setExploreView(id);
  };

  const slide = (_event: Event, value: number | number[]): void => {
    const next = Array.isArray(value) ? (value[0] ?? DEFAULT_SLIDER) : value;
    setSlider(next);
    engine.setExploreSlider(next);
  };

  return {
    view,
    slider,
    caption: CAPTIONS[view],
    hint,
    showSlider: view === 'parts',
    choose,
    slide,
    sliderText: sliderTextOf,
  };
};
