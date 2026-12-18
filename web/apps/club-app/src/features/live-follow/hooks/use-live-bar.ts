import { useCurrentLiveQuery } from '../api';
import type { LiveBarView } from '../live-bar-view';
import { liveBarOf } from '../live-bar-view';
import { LIVE_SHEET_ID } from '../live-follow-copy';

export interface LiveBar {
  view: LiveBarView | null;
  open: () => void;
}

export const useLiveBar = (openSheet: (sheetId: string) => void): LiveBar => {
  const live = useCurrentLiveQuery().data?.live ?? null;

  return {
    view: live === null ? null : liveBarOf(live),
    open: () => {
      openSheet(LIVE_SHEET_ID);
    },
  };
};
