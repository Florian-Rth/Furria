import { useNow } from '@/lib/use-now';
import type { WaitingLineView } from '../live-direction-view';
import { waitingLinesOf } from '../live-direction-view';
import type { LiveDirectionEvent } from '../schemas';

const TICK_MS = 500;

export const useWaitingLines = (read: LiveDirectionEvent): WaitingLineView[] => {
  const now = useNow(TICK_MS, read.waitingPushes.length > 0);

  return waitingLinesOf(read, now.getTime());
};
