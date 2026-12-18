import { PinCopySlot } from './internal/layout/PinCopySlot';
import { PinExperienceRoot } from './internal/layout/PinExperienceRoot';
import { PinSection } from './internal/layout/PinSection';
import { PinCaption } from './internal/ui/PinCaption';
import { PinCounter } from './internal/ui/PinCounter';
import { PinEyebrow } from './internal/ui/PinEyebrow';
import { PinHeadline } from './internal/ui/PinHeadline';
import { PinHomeLink } from './internal/ui/PinHomeLink';
import { PinLine } from './internal/ui/PinLine';
import { PinSpecGrid } from './internal/ui/PinSpecGrid';
import { PinSrCounter } from './internal/ui/PinSrCounter';
import { PinSrFigure } from './internal/ui/PinSrFigure';

export const PinExperience = Object.assign(PinExperienceRoot, {
  Section: PinSection,
  CopySlot: PinCopySlot,
  Eyebrow: PinEyebrow,
  Headline: PinHeadline,
  Line: PinLine,
  Caption: PinCaption,
  SrFigure: PinSrFigure,
  SrCounter: PinSrCounter,
  Counter: PinCounter,
  SpecGrid: PinSpecGrid,
  HomeLink: PinHomeLink,
});
