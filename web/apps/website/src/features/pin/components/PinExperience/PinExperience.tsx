import { PinCopySlot } from './internal/layout/PinCopySlot';
import { PinExperienceRoot } from './internal/layout/PinExperienceRoot';
import { PinSection } from './internal/layout/PinSection';
import { PinCaption } from './internal/ui/PinCaption';
import { PinClock } from './internal/ui/PinClock';
import { PinCompareRow } from './internal/ui/PinCompareRow';
import { PinCounter } from './internal/ui/PinCounter';
import { PinExploreButton } from './internal/ui/PinExploreButton';
import { PinEyebrow } from './internal/ui/PinEyebrow';
import { PinHeadline } from './internal/ui/PinHeadline';
import { PinHomeLink } from './internal/ui/PinHomeLink';
import { PinLine } from './internal/ui/PinLine';
import { PinScrollCue } from './internal/ui/PinScrollCue';
import { PinSpecGrid } from './internal/ui/PinSpecGrid';
import { PinSrCounter } from './internal/ui/PinSrCounter';
import { PinSrFigure } from './internal/ui/PinSrFigure';
import { PinStaccato } from './internal/ui/PinStaccato';

export const PinExperience = Object.assign(PinExperienceRoot, {
  Section: PinSection,
  CopySlot: PinCopySlot,
  Eyebrow: PinEyebrow,
  Headline: PinHeadline,
  Line: PinLine,
  Caption: PinCaption,
  SrFigure: PinSrFigure,
  SrCounter: PinSrCounter,
  Staccato: PinStaccato,
  CompareRow: PinCompareRow,
  Clock: PinClock,
  Counter: PinCounter,
  ScrollCue: PinScrollCue,
  SpecGrid: PinSpecGrid,
  ExploreButton: PinExploreButton,
  HomeLink: PinHomeLink,
});
