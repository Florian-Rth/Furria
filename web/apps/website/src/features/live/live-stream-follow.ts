import { requestLiveStream } from './requests';
import type { LiveStreamLine } from './schemas';

const FIRST_RETRY_MS = 1_000;
const LAST_RETRY_MS = 30_000;
const HEARTBEAT_MS = 20_000;
const STALL_MS = HEARTBEAT_MS * 2.5;

export interface LiveStreamFollowing {
  monitorKey: string | null;
  onLine: (line: LiveStreamLine) => void;
  onConnection: (connected: boolean) => void;
}

export const retryDelayOf = (failedAttempts: number): number =>
  Math.min(LAST_RETRY_MS, FIRST_RETRY_MS * 2 ** Math.max(0, failedAttempts - 1));

export const followLiveStream = ({
  monitorKey,
  onLine,
  onConnection,
}: LiveStreamFollowing): (() => void) => {
  let stream: AbortController | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let stallTimer: ReturnType<typeof setTimeout> | null = null;
  let failedAttempts = 0;
  let stopped = false;

  const shouldListen = (): boolean => !stopped && document.visibilityState === 'visible';

  const clearStall = (): void => {
    if (stallTimer !== null) {
      clearTimeout(stallTimer);
      stallTimer = null;
    }
  };

  const halt = (): void => {
    clearStall();
    if (retryTimer !== null) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    const running = stream;
    stream = null;
    running?.abort();
  };

  const retryLater = (): void => {
    if (!shouldListen()) {
      return;
    }
    retryTimer = setTimeout(() => {
      retryTimer = null;
      sync();
    }, retryDelayOf(failedAttempts));
  };

  const restartStalled = (): void => {
    halt();
    failedAttempts += 1;
    onConnection(false);
    retryLater();
  };

  const watchForStall = (): void => {
    clearStall();
    stallTimer = setTimeout(restartStalled, STALL_MS);
  };

  const receive = (line: LiveStreamLine): void => {
    watchForStall();
    if (line.kind === 'ready') {
      onConnection(true);
    } else {
      failedAttempts = 0;
    }
    onLine(line);
  };

  const listen = async (): Promise<void> => {
    const controller = new AbortController();
    stream = controller;

    try {
      await requestLiveStream({ monitorKey, signal: controller.signal, onLine: receive });
    } catch {
      failedAttempts += 1;
    }

    if (stream === controller) {
      stream = null;
      clearStall();
      onConnection(false);
      retryLater();
    }
  };

  const sync = (): void => {
    if (!shouldListen()) {
      halt();
      return;
    }
    if (stream === null && retryTimer === null) {
      void listen();
    }
  };

  const reconnectNow = (): void => {
    halt();
    failedAttempts = 0;
    sync();
  };

  document.addEventListener('visibilitychange', sync);
  window.addEventListener('online', reconnectNow);
  sync();

  return (): void => {
    stopped = true;
    document.removeEventListener('visibilitychange', sync);
    window.removeEventListener('online', reconnectNow);
    halt();
  };
};
