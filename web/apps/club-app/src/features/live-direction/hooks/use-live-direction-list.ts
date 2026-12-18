import { useLiveDirectionEventsQuery } from '../api';
import type { ListSection } from '../live-direction-view';
import { listSectionsOf } from '../live-direction-view';

export type LiveDirectionListRead =
  | { kind: 'loading' }
  | { kind: 'failed' }
  | { kind: 'empty' }
  | { kind: 'shown'; sections: ListSection[] };

export interface LiveDirectionListControl {
  read: LiveDirectionListRead;
  isRetrying: boolean;
  retry: () => void;
}

const todayStartOf = (now: Date): number =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

export const useLiveDirectionList = (): LiveDirectionListControl => {
  const query = useLiveDirectionEventsQuery();
  const events = query.data?.events;
  const sections = events === undefined ? [] : listSectionsOf(events, todayStartOf(new Date()));

  const read: LiveDirectionListRead =
    events === undefined
      ? { kind: query.error === null ? 'loading' : 'failed' }
      : sections.length === 0
        ? { kind: 'empty' }
        : { kind: 'shown', sections };

  return {
    read,
    isRetrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
  };
};
