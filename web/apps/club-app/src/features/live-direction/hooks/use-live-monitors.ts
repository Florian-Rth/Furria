import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import type { ChangeEvent, FormEvent } from 'react';
import { useState } from 'react';
import { toWriteErrorMessage } from '@/lib/write-error';
import {
  useLiveDirectionEventQuery,
  useLiveMonitorPairingMutation,
  useLiveMonitorRemovalMutation,
} from '../api';
import { MONITOR_CODE_HINT } from '../live-direction-copy';
import type { LiveDeskRead } from '../live-direction-view';
import { deskOriginOf, isRunning, liveDeskReadOf } from '../live-direction-view';
import type { LiveMonitor } from '../schemas';

export interface LiveMonitorCodeField {
  value: string;
  hasError: boolean;
  helperText: string;
  busy: boolean;
  disabled: boolean;
  change: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}

export interface LiveMonitorsControl {
  read: LiveDeskRead;
  origin: KkScreenOrigin;
  running: boolean;
  monitors: readonly LiveMonitor[];
  code: LiveMonitorCodeField;
  remove: (monitorId: number) => void;
  isRetrying: boolean;
  retry: () => void;
}

export const useLiveMonitors = (eventId: number): LiveMonitorsControl => {
  const query = useLiveDirectionEventQuery(eventId);
  const pairing = useLiveMonitorPairingMutation(eventId);
  const removal = useLiveMonitorRemovalMutation(eventId);
  const [code, setCode] = useState('');
  const event = query.data;
  const evening = event?.evening ?? null;
  const running = isRunning(evening);
  const trimmed = code.trim();
  const refusal = toWriteErrorMessage(pairing.error);

  const submit = (formEvent: FormEvent<HTMLFormElement>): void => {
    formEvent.preventDefault();
    if (!isRunning(evening) || trimmed.length === 0 || pairing.isPending) {
      return;
    }
    pairing.mutate(
      { liveEveningId: evening.liveEveningId, code: trimmed },
      {
        onSuccess: () => {
          setCode('');
        },
      },
    );
  };

  const remove = (monitorId: number): void => {
    if (isRunning(evening)) {
      removal.mutate({ liveEveningId: evening.liveEveningId, monitorId });
    }
  };

  return {
    read: liveDeskReadOf(event, query.error),
    origin: deskOriginOf(event, eventId),
    running,
    monitors: event?.monitors ?? [],
    code: {
      value: code,
      hasError: refusal !== null,
      helperText: refusal ?? MONITOR_CODE_HINT,
      busy: pairing.isPending,
      disabled: !running || trimmed.length === 0,
      change: (changeEvent) => {
        setCode(changeEvent.target.value.toUpperCase());
        pairing.reset();
      },
      submit,
    },
    remove,
    isRetrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
  };
};
