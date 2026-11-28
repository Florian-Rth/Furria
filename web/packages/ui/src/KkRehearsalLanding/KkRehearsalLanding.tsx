import { KkRehearsalLandingCell } from './internal/layout/KkRehearsalLandingCell';
import { KkRehearsalLandingRoot } from './internal/layout/KkRehearsalLandingRoot';
import { KkRehearsalLandingStage } from './internal/layout/KkRehearsalLandingStage';
import { KkRehearsalLandingTiles } from './internal/layout/KkRehearsalLandingTiles';
import { KkRehearsalLandingGo } from './internal/ui/KkRehearsalLandingGo';
import { KkRehearsalLandingGoOff } from './internal/ui/KkRehearsalLandingGoOff';
import { KkRehearsalLandingLoop } from './internal/ui/KkRehearsalLandingLoop';
import { KkRehearsalLandingMeta } from './internal/ui/KkRehearsalLandingMeta';
import { KkRehearsalLandingPips } from './internal/ui/KkRehearsalLandingPips';
import { KkRehearsalLandingReach } from './internal/ui/KkRehearsalLandingReach';
import { KkRehearsalLandingStepsLink } from './internal/ui/KkRehearsalLandingStepsLink';
import { KkRehearsalLandingTile } from './internal/ui/KkRehearsalLandingTile';

export type { RehearsalRouteLink as KkRehearsalLandingLink } from '../internal/rehearsal-link';

export const KkRehearsalLanding = Object.assign(KkRehearsalLandingRoot, {
  Meta: KkRehearsalLandingMeta,
  Stage: KkRehearsalLandingStage,
  Reach: KkRehearsalLandingReach,
  Pips: KkRehearsalLandingPips,
  Loop: KkRehearsalLandingLoop,
  Go: KkRehearsalLandingGo,
  GoOff: KkRehearsalLandingGoOff,
  Tiles: KkRehearsalLandingTiles,
  Cell: KkRehearsalLandingCell,
  Tile: KkRehearsalLandingTile,
  StepsLink: KkRehearsalLandingStepsLink,
});
