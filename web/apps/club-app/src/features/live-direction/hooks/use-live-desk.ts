import type {
  KkScreenActionBar,
  KkScreenActions,
  KkScreenDeed,
} from '@furria/ui/screen-declaration';
import { useState } from 'react';
import { LIVE_DIRECTION_TITLE } from '@/features/session/app-sections';
import { isNotFoundError } from '@/lib/query-error';
import { toWriteErrorMessage } from '@/lib/write-error';
import { useLiveDeskMutation, useLiveDirectionEventQuery } from '../api';
import {
  BACK_LABEL,
  END_LABEL,
  FINISH_LABEL,
  LIVE_START_LABEL,
  NEXT_LABEL,
  START_REFUSALS,
  TRIAL_START_LABEL,
  toPlayedMeta,
} from '../live-direction-copy';
import { hasNextAct, isRunning } from '../live-direction-view';
import type { LiveCommand } from '../requests';
import type { LiveDirectionEvent } from '../schemas';

export type LiveDeskRead =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'failed' }
  | { kind: 'shown'; event: LiveDirectionEvent };

export interface LiveEndDialog {
  open: boolean;
  played: string;
  close: () => void;
  confirm: () => void;
}

export interface LiveDeskControl {
  read: LiveDeskRead;
  title: string;
  action: KkScreenActionBar | undefined;
  actions: KkScreenActions | undefined;
  endDialog: LiveEndDialog;
  isRetrying: boolean;
  retry: () => void;
}

const readOf = (event: LiveDirectionEvent | undefined, error: Error | null): LiveDeskRead => {
  if (event !== undefined) {
    return { kind: 'shown', event };
  }
  if (isNotFoundError(error)) {
    return { kind: 'missing' };
  }

  return error === null ? { kind: 'loading' } : { kind: 'failed' };
};

const playedOf = (event: LiveDirectionEvent): string =>
  toPlayedMeta(
    event.lines.filter((line) => line.state === 'done' || line.state === 'onStage').length,
    event.lines.length,
  );

export const useLiveDesk = (eventId: number): LiveDeskControl => {
  const query = useLiveDirectionEventQuery(eventId);
  const desk = useLiveDeskMutation(eventId);
  const [isEndOpen, setEndOpen] = useState(false);
  const [refusedVersion, setRefusedVersion] = useState<number | null>(null);
  const event = query.data;
  const read = readOf(event, query.error);
  const busy = desk.isPending;
  const currentVersion = event?.evening?.version ?? 0;
  const refusal =
    desk.error !== null && refusedVersion === currentVersion
      ? toWriteErrorMessage(desk.error)
      : null;
  const markRefused = { onError: () => setRefusedVersion(currentVersion) };

  const sendCommand = (command: LiveCommand): void => {
    const evening = event?.evening;

    if (evening !== null && evening !== undefined) {
      desk.mutate(
        {
          kind: 'command',
          liveEveningId: evening.liveEveningId,
          command,
          version: evening.version,
        },
        markRefused,
      );
    }
  };

  const startDeed = (trial: boolean, disabled: boolean): KkScreenDeed => ({
    label: trial ? TRIAL_START_LABEL : LIVE_START_LABEL,
    icon: trial ? 'replay' : 'live',
    loading: busy,
    disabled,
    onSelect: () => {
      desk.mutate({ kind: 'start', eventId, trial }, markRefused);
    },
  });

  const commandDeed = (command: LiveCommand, label: string): KkScreenDeed => ({
    label,
    icon: command === 'back' ? 'stepBack' : 'stepNext',
    loading: busy,
    onSelect: () => {
      sendCommand(command);
    },
  });

  const actionOf = (shown: LiveDirectionEvent): KkScreenActionBar => {
    const startRefusal = START_REFUSALS[shown.state];
    const { evening } = shown;
    const running = isRunning(evening);
    const context =
      refusal !== null
        ? { text: refusal, tone: 'consequence' as const }
        : !running && startRefusal !== undefined
          ? { text: startRefusal, tone: 'quiet' as const }
          : undefined;

    if (isRunning(evening)) {
      const finishes = evening.phase === 'onStage' && !hasNextAct(shown.lines);

      return {
        context,
        primary: commandDeed('next', finishes ? FINISH_LABEL : NEXT_LABEL),
        secondary: commandDeed('back', BACK_LABEL),
      };
    }

    const canGoLive = startRefusal === undefined;
    const canTry = shown.state !== 'noOrder' && shown.state !== 'cancelled';
    const back = evening === null ? undefined : commandDeed('back', BACK_LABEL);
    const trialAside = canGoLive ? startDeed(true, false) : undefined;

    return {
      context,
      primary: canGoLive ? startDeed(false, false) : startDeed(true, !canTry),
      secondary: back ?? trialAside,
    };
  };

  const endAction: KkScreenActions = [
    {
      id: 'end',
      label: END_LABEL,
      icon: 'close',
      onSelect: () => {
        setEndOpen(true);
      },
    },
  ];

  return {
    read,
    title: event?.title ?? LIVE_DIRECTION_TITLE,
    action: event === undefined ? undefined : actionOf(event),
    actions: isRunning(event?.evening ?? null) ? endAction : undefined,
    endDialog: {
      open: isEndOpen,
      played: event === undefined ? '' : playedOf(event),
      close: () => {
        setEndOpen(false);
      },
      confirm: () => {
        setEndOpen(false);
        sendCommand('end');
      },
    },
    isRetrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
  };
};
