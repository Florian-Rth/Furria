import { KkRehearsalLandingCell } from './internal/layout/KkRehearsalLandingCell';
import { KkRehearsalLandingFoot } from './internal/layout/KkRehearsalLandingFoot';
import { KkRehearsalLandingFootEnd } from './internal/layout/KkRehearsalLandingFootEnd';
import { KkRehearsalLandingOverlay } from './internal/layout/KkRehearsalLandingOverlay';
import { KkRehearsalLandingRoot } from './internal/layout/KkRehearsalLandingRoot';
import { KkRehearsalLandingSide } from './internal/layout/KkRehearsalLandingSide';
import { KkRehearsalLandingStage } from './internal/layout/KkRehearsalLandingStage';
import { KkRehearsalLandingTiles } from './internal/layout/KkRehearsalLandingTiles';
import { KkRehearsalLandingGo } from './internal/ui/KkRehearsalLandingGo';
import { KkRehearsalLandingGoOff } from './internal/ui/KkRehearsalLandingGoOff';
import { KkRehearsalLandingLoop } from './internal/ui/KkRehearsalLandingLoop';
import { KkRehearsalLandingPips } from './internal/ui/KkRehearsalLandingPips';
import { KkRehearsalLandingReach } from './internal/ui/KkRehearsalLandingReach';
import { KkRehearsalLandingStepsBlank } from './internal/ui/KkRehearsalLandingStepsBlank';
import { KkRehearsalLandingStepsLink } from './internal/ui/KkRehearsalLandingStepsLink';
import { KkRehearsalLandingTile } from './internal/ui/KkRehearsalLandingTile';
import { KkRehearsalLandingTileBlank } from './internal/ui/KkRehearsalLandingTileBlank';

export type { RehearsalRouteLink as KkRehearsalLandingLink } from '../internal/rehearsal-link';

export const KkRehearsalLanding = Object.assign(KkRehearsalLandingRoot, {
  Stage: KkRehearsalLandingStage,
  Side: KkRehearsalLandingSide,
  Reach: KkRehearsalLandingReach,
  Overlay: KkRehearsalLandingOverlay,
  Foot: KkRehearsalLandingFoot,
  FootEnd: KkRehearsalLandingFootEnd,
  Pips: KkRehearsalLandingPips,
  Loop: KkRehearsalLandingLoop,
  Go: KkRehearsalLandingGo,
  GoOff: KkRehearsalLandingGoOff,
  Tiles: KkRehearsalLandingTiles,
  Cell: KkRehearsalLandingCell,
  Tile: KkRehearsalLandingTile,
  TileBlank: KkRehearsalLandingTileBlank,
  StepsLink: KkRehearsalLandingStepsLink,
  StepsBlank: KkRehearsalLandingStepsBlank,
});
