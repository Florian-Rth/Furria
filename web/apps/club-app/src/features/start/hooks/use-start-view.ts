import { useMyActsQuery } from '@/features/acts/api';
import type { MyAct } from '@/features/acts/schemas';
import { usePendingAnswers } from '@/features/attendance/hooks/use-pending-answers';
import { useSettledAnswers } from '@/features/attendance/hooks/use-settled-answers';
import { useOpenBeerPotQuery } from '@/features/beer-list/api';
import { useCurrentLiveQuery } from '@/features/live-follow/api';
import { useMeQuery } from '@/features/session/api';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { useMinuteNow } from '@/lib/use-minute-now';
import { useStartQuery } from '../api';
import { withBeerDesk } from '../beer-desk-tile';
import { showsDirectionTile } from '../direction-tile';
import { boardPanelsOf, practisableActsOf } from '../practice-tile';
import type { BoardPanel, Start } from '../schemas';
import { toHeldAnswers, withPendingAnswers } from '../start-answer';
import { startScreenOf, withoutQuiet } from '../start-board';
import { toStartErrorMessage } from '../start-messages';
import { useQuietMemory } from './use-quiet-memory';
import { useReshapeRefetch } from './use-reshape-refetch';
import { useSkeletonDelay } from './use-skeleton-delay';
import { useStartVisit } from './use-start-visit';
import { useStraySheet } from './use-stray-sheet';

export interface StartBoard {
  start: Start;
  panels: BoardPanel[];
  dimmedKeys: ReadonlySet<string>;
  now: Date;
  canReadClub: boolean;
  memberSince: string | null;
  lastSeenAnnouncementAt: string | null | undefined;
  touch: (key: string) => void;
  quiet: (key: string, until: string) => void;
}

export type StartView =
  | { screen: 'waiting' | 'skeleton' | 'inactive' | 'empty' }
  | { screen: 'error'; message: string; retry: () => void; retrying: boolean }
  | { screen: 'board'; board: StartBoard };

const NO_DIMMED_KEYS: ReadonlySet<string> = new Set();
const NO_ACTS: readonly MyAct[] = [];

export const useStartView = (): StartView => {
  const query = useStartQuery();
  const me = useMeQuery();
  const permissions = usePermissions();
  const now = useMinuteNow();
  const { visit, touched, touch } = useStartVisit(query.data);
  const personId = me.data?.person?.id ?? null;
  const { memory, quiet } = useQuietMemory(personId);
  const heldAnswers = toHeldAnswers(usePendingAnswers(), useSettledAnswers(), query.data);
  const practised = practisableActsOf(useMyActsQuery().data?.acts ?? NO_ACTS);
  const operates = permissions.has(PERMISSION_KEYS.beerListManage);
  const openBeerPotId = useOpenBeerPotQuery(operates).data?.pot?.beerPotId ?? null;
  const deskPotId = operates ? openBeerPotId : null;
  const followsLive = showsDirectionTile(useCurrentLiveQuery().data);
  const ready = visit !== null && me.data !== undefined;
  const errorMessage = visit === null ? toStartErrorMessage(query.error) : null;
  const skeletonDue = useSkeletonDelay(!ready && errorMessage === null);
  const start = ready
    ? withPendingAnswers(withoutQuiet(visit.start, memory, touched), heldAnswers)
    : null;

  const refetch = (): void => {
    void query.refetch();
  };

  useReshapeRefetch(query.data?.reshapeAt ?? null, refetch);
  useStraySheet(start);

  const screen = startScreenOf({
    start,
    ownPanels: practised.length > 0 || deskPotId !== null || followsLive,
    failed: errorMessage !== null,
    skeletonDue,
  });

  if (screen.kind === 'board') {
    return {
      screen: screen.kind,
      board: {
        start: screen.start,
        panels: withBeerDesk(boardPanelsOf(screen.start.panels, practised), deskPotId),
        dimmedKeys: visit?.dimmedKeys ?? NO_DIMMED_KEYS,
        now,
        canReadClub: permissions.has(PERMISSION_KEYS.clubRead),
        memberSince: me.data?.membership.memberSince ?? null,
        lastSeenAnnouncementAt: me.data?.lastSeenAnnouncementAt,
        touch,
        quiet,
      },
    };
  }
  if (screen.kind === 'error') {
    return {
      screen: screen.kind,
      message: errorMessage ?? '',
      retry: refetch,
      retrying: query.isFetching,
    };
  }

  return { screen: screen.kind };
};
