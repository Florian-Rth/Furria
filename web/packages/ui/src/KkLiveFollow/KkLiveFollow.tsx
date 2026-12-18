import { KkLiveFollowMap } from './internal/layout/KkLiveFollowMap';
import { KkLiveFollowRoot } from './internal/layout/KkLiveFollowRoot';
import { KkLiveFollowEnd } from './internal/ui/KkLiveFollowEnd';
import { KkLiveFollowHead } from './internal/ui/KkLiveFollowHead';
import { KkLiveFollowStop } from './internal/ui/KkLiveFollowStop';

export type {
  KkLiveFollowBadgeMode,
  KkLiveFollowRail,
  KkLiveFollowStopKind,
  KkLiveFollowTone,
} from './internal/live-follow-paint';

export const KkLiveFollow = Object.assign(KkLiveFollowRoot, {
  Head: KkLiveFollowHead,
  Map: KkLiveFollowMap,
  Stop: KkLiveFollowStop,
  End: KkLiveFollowEnd,
});
