import { PinExploreRoot } from './internal/layout/PinExploreRoot';
import { PinExploreBar } from './internal/ui/PinExploreBar';
import { PinExploreClose } from './internal/ui/PinExploreClose';
import { PinExploreSurface } from './internal/ui/PinExploreSurface';

export const PinExplore = Object.assign(PinExploreRoot, {
  Surface: PinExploreSurface,
  Close: PinExploreClose,
  Bar: PinExploreBar,
});
