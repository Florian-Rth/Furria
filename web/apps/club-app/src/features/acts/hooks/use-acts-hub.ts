import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import { useIsWideScreen } from '@furria/ui/use-is-wide-screen';
import type { UseQueryResult } from '@tanstack/react-query';
import { useChildMatches, useNavigate, useRouter } from '@tanstack/react-router';
import { runningActKindsOf } from '@/features/act-kinds/act-kinds-list';
import { useActKindsQuery } from '@/features/act-kinds/api';
import type { ActKind } from '@/features/act-kinds/schemas';
import { useActsQuery, useRunningOrdersQuery } from '@/features/running-order/api';
import { usePlansRunningOrder } from '@/features/running-order/hooks/use-plans-running-order';
import type { ActGroup, ActsResponse, CatalogueAct } from '@/features/running-order/schemas';
import { appRouteApi } from '@/features/session/app-route';
import { ACTS_PATH } from '@/features/session/app-sections';
import { relevantSessionYear } from '@/lib/club';
import { useCloseOnEscape } from '@/lib/use-close-on-escape';
import { useNow } from '@/lib/use-now';
import { useSpotBehind } from '@/lib/use-spot-behind';
import type { ActSection, ActsFilterEntry } from '../acts-catalogue';
import {
  filterEntriesOf,
  filterKindsOf,
  knownFilterOf,
  matchesQuery,
  visibleSectionsOf,
} from '../acts-catalogue';
import { toClosedSessionNote, toKindsLinkMeta, toSessionLabel } from '../acts-copy';
import { ACT_PANE_PATH, NEW_ACT_PANE_PATH, PLANNER_PATH } from '../acts-origin';
import type { ActOverlap, PersonLoad } from '../acts-overlap';
import { carriersAmongOf, overlapsOf, personInActsOf, personLoadsOf } from '../acts-overlap';
import type { OpenActsPane } from '../acts-pane';
import { actsPaneOf, openActsPaneOf } from '../acts-pane';
import { upcomingPerformancesOf } from '../acts-runs';
import { isSessionClosed, sessionSearchOf } from '../acts-session';
import type { ActsFilter, ActsSearch } from '../schemas';

const NO_ACTS: readonly CatalogueAct[] = [];
const NO_KINDS: readonly ActKind[] = [];
const NO_GROUPS: readonly ActGroup[] = [];
const CLOCK_MS = 60_000;

export interface ActsHub {
  query: UseQueryResult<ActsResponse, Error>;
  seesWishes: boolean;
  sessionValue: string;
  sessionChoices: KkChoiceChip[];
  showsSessionChoice: boolean;
  closedSessionNote: string | null;
  isSideOpen: boolean;
  pane: OpenActsPane | null;
  paneGone: boolean;
  selectedActId: number | null;
  acts: readonly CatalogueAct[];
  filter: ActsFilter;
  filters: ActsFilterEntry[];
  kindsLine: string | null;
  sections: ActSection[];
  overlaps: Map<number, ActOverlap>;
  runs: Map<number, number>;
  people: number;
  carriers: PersonLoad[];
  spotlight: PersonLoad | null;
  isWide: boolean;
  chooseFilter: (filter: ActsFilter) => void;
  chooseSession: (value: string) => void;
  open: (actId: number) => void;
  openNew: () => void;
  close: () => void;
  created: (actId: number, sessionYear: number | null) => void;
  toggleSpotlight: (personId: number) => void;
  clearSpotlight: () => void;
  reload: () => void;
}

export const useActsHub = (search: ActsSearch, mayRead: boolean): ActsHub => {
  const plans = usePlansRunningOrder();
  const query = useActsQuery(search.session ?? null, mayRead);
  const actKinds = useActKindsQuery(mayRead);
  const runningOrders = useRunningOrdersQuery(mayRead && plans);
  const { q } = appRouteApi.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const behind = useSpotBehind();
  const childMatch = useChildMatches()[0];
  const isWide = useIsWideScreen();
  const now = useNow(CLOCK_MS);
  const acts = query.data?.acts ?? NO_ACTS;
  const requestedPane = actsPaneOf(childMatch);
  const pane = openActsPaneOf(requestedPane, acts);
  const searched = acts.filter((act) => matchesQuery(act, q ?? null));
  const requestedFilter = search.filter ?? 'all';
  const clubKinds = runningActKindsOf(actKinds.data?.actKinds ?? NO_KINDS);
  const filters = filterEntriesOf(searched, filterKindsOf(clubKinds, acts));
  const filter = knownFilterOf(requestedFilter, filters, actKinds.data !== undefined);
  const spreadKindCount = clubKinds.filter((kind) => kind.spread !== null).length;
  const spotlightId = search.person ?? null;
  const sessionYear = query.data?.sessionYear ?? null;
  const relevantYear = relevantSessionYear(now);
  const sessionClosed = sessionYear !== null && isSessionClosed(sessionYear, relevantYear);
  const openGroups = sessionClosed ? NO_GROUPS : (query.data?.groups ?? NO_GROUPS);
  const sessionChoices = (query.data?.sessionYears ?? []).map((year) => ({
    id: String(year),
    label: toSessionLabel(year),
  }));

  const go = (patch: Partial<ActsSearch>, replace: boolean): void => {
    void navigate({
      to: '.',
      search: (previous) => ({ ...previous, ...patch }),
      replace,
      resetScroll: false,
    });
  };
  const close = (): void => {
    if (behind?.pathname === ACTS_PATH) {
      router.history.back();
      return;
    }

    void navigate({
      from: ACTS_PATH,
      to: ACTS_PATH,
      search: (previous) => previous,
      replace: true,
      resetScroll: false,
    });
  };

  useCloseOnEscape(isWide && pane !== null, close);

  return {
    query,
    seesWishes: plans,
    sessionValue: String(sessionYear),
    sessionChoices,
    showsSessionChoice: sessionChoices.length > 1,
    closedSessionNote:
      sessionClosed && sessionYear !== null ? toClosedSessionNote(sessionYear) : null,
    isSideOpen: isWide && pane !== null,
    pane,
    paneGone:
      requestedPane?.kind === 'act' &&
      pane === null &&
      query.data !== undefined &&
      !query.isPlaceholderData,
    selectedActId: pane?.kind === 'act' ? pane.act.actId : null,
    acts,
    filter,
    filters,
    kindsLine:
      actKinds.data === undefined ? null : toKindsLinkMeta(clubKinds.length, spreadKindCount),
    sections: visibleSectionsOf(acts, openGroups, filter, q ?? null),
    overlaps: overlapsOf(acts),
    runs: upcomingPerformancesOf(runningOrders.data?.runningOrders ?? [], now),
    people: personLoadsOf(searched).length,
    carriers: carriersAmongOf(acts, searched),
    spotlight: personInActsOf(spotlightId, acts),
    isWide,
    chooseFilter: (next) => {
      go({ filter: next === 'all' ? undefined : next }, true);
    },
    chooseSession: (value) => {
      void navigate({
        from: ACTS_PATH,
        to: ACTS_PATH,
        search: (previous) => ({
          ...previous,
          session: sessionSearchOf(Number(value), relevantYear),
        }),
        replace: true,
        resetScroll: false,
      });
    },
    open: (actId) => {
      void navigate({
        from: ACTS_PATH,
        to: ACT_PANE_PATH,
        params: { actId: String(actId) },
        search: (previous) => previous,
        resetScroll: false,
      });
    },
    openNew: () => {
      void navigate({
        from: ACTS_PATH,
        to: NEW_ACT_PANE_PATH,
        search: (previous) => previous,
        resetScroll: false,
      });
    },
    close,
    created: (actId, createdYear) => {
      if (search.from === undefined) {
        void navigate({
          from: ACTS_PATH,
          to: ACT_PANE_PATH,
          params: { actId: String(actId) },
          search: (previous) => ({
            ...previous,
            session:
              createdYear === null ? previous.session : sessionSearchOf(createdYear, relevantYear),
          }),
          replace: true,
          resetScroll: false,
        });
        return;
      }

      void navigate({
        to: PLANNER_PATH,
        params: { eventId: String(search.from) },
        search: { mode: 'pick' },
      });
    },
    toggleSpotlight: (personId) => {
      go({ person: personId === spotlightId ? undefined : personId }, true);
    },
    clearSpotlight: () => {
      go({ person: undefined }, true);
    },
    reload: () => {
      void query.refetch();
    },
  };
};
