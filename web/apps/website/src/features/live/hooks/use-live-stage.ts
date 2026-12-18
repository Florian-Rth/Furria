import { useRouter } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { followLiveStream } from '@/features/live/live-stream-follow';
import type { LiveStreamLine, PublicLiveEvening } from '@/features/live/schemas';

export interface LiveStage {
  evening: PublicLiveEvening | null;
  connected: boolean;
}

export const useLiveStage = (): LiveStage => {
  const router = useRouter();
  const [evening, setEvening] = useState<PublicLiveEvening | null>(null);
  const [connected, setConnected] = useState(true);

  useEffect(() => {
    const receive = (line: LiveStreamLine): void => {
      if (line.kind !== 'evening') {
        return;
      }
      if (line.evening === null) {
        void router.invalidate();
        return;
      }
      setEvening(line.evening);
    };

    return followLiveStream({ monitorKey: null, onLine: receive, onConnection: setConnected });
  }, [router]);

  return { evening, connected };
};
