import { KkLiveFollowDockItems } from './internal/layout/KkLiveFollowDockItems';
import { KkLiveFollowMap } from './internal/layout/KkLiveFollowMap';
import { KkLiveFollowRoot } from './internal/layout/KkLiveFollowRoot';
import { KkLiveFollowDock } from './internal/ui/KkLiveFollowDock';
import { KkLiveFollowDockItem } from './internal/ui/KkLiveFollowDockItem';
import { KkLiveFollowEnd } from './internal/ui/KkLiveFollowEnd';
import { KkLiveFollowHead } from './internal/ui/KkLiveFollowHead';
import { KkLiveFollowStop } from './internal/ui/KkLiveFollowStop';

export type {
  KkLiveFollowBadgeMode,
  KkLiveFollowDockTone,
  KkLiveFollowRail,
  KkLiveFollowStopKind,
  KkLiveFollowTone,
} from './internal/live-follow-paint';

export const KkLiveFollow = Object.assign(KkLiveFollowRoot, {
  Head: KkLiveFollowHead,
  Map: KkLiveFollowMap,
  Stop: KkLiveFollowStop,
  End: KkLiveFollowEnd,
  Dock: KkLiveFollowDock,
  DockItems: KkLiveFollowDockItems,
  DockItem: KkLiveFollowDockItem,
});
