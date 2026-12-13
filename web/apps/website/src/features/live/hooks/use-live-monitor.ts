import { useEffect, useState } from 'react';
import { followLiveStream } from '@/features/live/live-stream-follow';
import { stageActIdOf } from '@/features/live/live-view';
import { requestLiveMonitorRegistration } from '@/features/live/requests';
import type {
  LiveMonitorPairing,
  LiveStreamLine,
  PublicLiveEvening,
} from '@/features/live/schemas';
import { safeLocalStorage } from '@/lib/browser-storage';

const MONITOR_KEY_STORAGE = 'furria.live-monitor-key';
export const STAGE_CLEAR_MS = 10_000;
const REGISTRATION_RETRY_MS = 10_000;

export type MonitorShown =
  | { kind: 'connecting' }
  | { kind: 'pairing'; pairing: LiveMonitorPairing }
  | { kind: 'evening'; evening: PublicLiveEvening };

export interface LiveMonitor {
  shown: MonitorShown;
  connected: boolean;
  stageClear: boolean;
}

const CONNECTING: MonitorShown = { kind: 'connecting' };

const registerMonitor = (onKey: (key: string) => void): (() => void) => {
  let cancelled = false;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;

  const attempt = async (): Promise<void> => {
    try {
      const { key } = await requestLiveMonitorRegistration();
      if (!cancelled) {
        safeLocalStorage.setItem(MONITOR_KEY_STORAGE, key);
        onKey(key);
      }
    } catch {
      if (!cancelled) {
        retryTimer = setTimeout(() => void attempt(), REGISTRATION_RETRY_MS);
      }
    }
  };

  void attempt();

  return (): void => {
    cancelled = true;
    if (retryTimer !== null) {
      clearTimeout(retryTimer);
    }
  };
};

const isNewStageAct = (before: MonitorShown, evening: PublicLiveEvening): boolean => {
  const stageActId = stageActIdOf(evening);

  return (
    before.kind === 'evening' &&
    before.evening.eventId === evening.eventId &&
    stageActId !== null &&
    stageActId !== stageActIdOf(before.evening)
  );
};

export const useLiveMonitor = (): LiveMonitor => {
  const [monitorKey, setMonitorKey] = useState<string | null>(() =>
    safeLocalStorage.getItem(MONITOR_KEY_STORAGE),
  );
  const [shown, setShown] = useState<MonitorShown>(CONNECTING);
  const [connected, setConnected] = useState(true);
  const [stageClearAt, setStageClearAt] = useState<number | null>(null);

  useEffect(() => {
    if (monitorKey === null) {
      setConnected(true);
      return registerMonitor(setMonitorKey);
    }

    let lastShown: MonitorShown = CONNECTING;

    const show = (next: MonitorShown): void => {
      lastShown = next;
      setShown(next);
    };

    const forgetKey = (): void => {
      safeLocalStorage.removeItem(MONITOR_KEY_STORAGE);
      show(CONNECTING);
      setMonitorKey(null);
    };

    const receive = (line: LiveStreamLine): void => {
      if (line.kind === 'unpaired') {
        forgetKey();
        return;
      }
      if (line.kind === 'pairing' && line.pairing !== null) {
        show({ kind: 'pairing', pairing: line.pairing });
        return;
      }
      if (line.kind === 'evening' && line.evening !== null) {
        if (isNewStageAct(lastShown, line.evening)) {
          setStageClearAt(Date.now());
        }
        show({ kind: 'evening', evening: line.evening });
      }
    };

    return followLiveStream({ monitorKey, onLine: receive, onConnection: setConnected });
  }, [monitorKey]);

  useEffect(() => {
    if (stageClearAt === null) {
      return;
    }
    const timer = setTimeout(() => {
      setStageClearAt(null);
    }, STAGE_CLEAR_MS);

    return (): void => {
      clearTimeout(timer);
    };
  }, [stageClearAt]);

  return { shown, connected, stageClear: stageClearAt !== null };
};
