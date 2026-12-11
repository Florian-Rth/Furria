import type { KkLiveDeskContext, KkLiveDeskDeed, KkLiveDeskGo } from '@furria/ui/live-desk-types';
import type { KkQuietScreenAction, KkScreenActions } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { LIVE_DIRECTION_TITLE } from '@/features/session/app-sections';
import { useNow } from '@/lib/use-now';
import { toWriteErrorMessage } from '@/lib/write-error';
import { useLiveDeskMutation, useLiveDirectionEventQuery } from '../api';
import type { DeskView } from '../live-desk-view';
import { deskViewOf } from '../live-desk-view';
import {
  BACK_LABEL,
  END_LABEL,
  LIVE_START_LABEL,
  NEXT_LABEL,
  QR_TITLE,
  START_REFUSALS,
  TRIAL_START_LABEL,
  toPlayedMeta,
} from '../live-direction-copy';
import type { LiveDeskRead } from '../live-direction-view';
import { isEndedTrial, isRunning, liveDeskReadOf } from '../live-direction-view';
import type { LiveCommand } from '../requests';
import type { LiveDirectionEvent } from '../schemas';

export interface LiveEndDialog {
  open: boolean;
  played: string;
  close: () => void;
  confirm: () => void;
}

export interface LiveDeskControls {
  context?: KkLiveDeskContext;
  go: KkLiveDeskGo;
  secondary?: KkLiveDeskDeed;
}

export interface LiveDeskControl {
  read: LiveDeskRead;
  title: string;
  desk: DeskView | undefined;
  controls: LiveDeskControls | undefined;
  actions: KkScreenActions;
  endDialog: LiveEndDialog;
  isRetrying: boolean;
  retry: () => void;
}

const playedOf = (event: LiveDirectionEvent): string =>
  toPlayedMeta(
    event.lines.filter((line) => line.state === 'done' || line.state === 'onStage').length,
    event.lines.length,
  );

const TICK_MS = 500;
const QR_PATH = '/live-direction/qr-code';

export const useLiveDesk = (eventId: number): LiveDeskControl => {
  const query = useLiveDirectionEventQuery(eventId);
  const deskWrite = useLiveDeskMutation(eventId);
  const [isEndOpen, setEndOpen] = useState(false);
  const [refusedVersion, setRefusedVersion] = useState<number | null>(null);
  const navigate = useNavigate();
  const event = query.data;
  const now = useNow(TICK_MS, (event?.waitingPushes.length ?? 0) > 0);
  const desk = event === undefined ? undefined : deskViewOf(event, now.getTime());
  const read = liveDeskReadOf(event, query.error);
  const busy = deskWrite.isPending;
  const currentVersion = event?.evening?.version ?? 0;
  const refusal =
    deskWrite.error !== null && refusedVersion === currentVersion
      ? toWriteErrorMessage(deskWrite.error)
      : null;
  const markRefused = { onError: () => setRefusedVersion(currentVersion) };

  const sendCommand = (command: LiveCommand): void => {
    const evening = event?.evening;

    if (evening !== null && evening !== undefined) {
      deskWrite.mutate(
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

  const startDeed = (trial: boolean, disabled: boolean): KkLiveDeskDeed => ({
    label: trial ? TRIAL_START_LABEL : LIVE_START_LABEL,
    icon: trial ? 'replay' : 'live',
    loading: busy,
    disabled,
    onSelect: () => {
      deskWrite.mutate({ kind: 'start', eventId, trial }, markRefused);
    },
  });

  const startGo = (trial: boolean, disabled: boolean): KkLiveDeskGo => ({
    ...startDeed(trial, disabled),
    eyebrow: null,
  });

  const backDeed: KkLiveDeskDeed = {
    label: BACK_LABEL,
    icon: 'stepBack',
    loading: false,
    disabled: busy,
    onSelect: () => {
      sendCommand('back');
    },
  };

  const nextGo = (label: string): KkLiveDeskGo => ({
    eyebrow: NEXT_LABEL,
    label,
    icon: 'stepNext',
    loading: busy,
    disabled: false,
    onSelect: () => {
      sendCommand('next');
    },
  });

  const controlsOf = (shown: LiveDirectionEvent, view: DeskView): LiveDeskControls => {
    const startRefusal = START_REFUSALS[shown.state];
    const { evening } = shown;
    const running = isRunning(evening);
    const context: KkLiveDeskContext | undefined =
      refusal !== null
        ? { text: refusal, tone: 'consequence' }
        : !running && startRefusal !== undefined
          ? { text: startRefusal, tone: 'quiet' }
          : undefined;

    if (running) {
      return { context, go: nextGo(view.goLabel), secondary: backDeed };
    }

    const canGoLive = startRefusal === undefined;
    const canTry = shown.state !== 'noOrder' && shown.state !== 'cancelled';
    const back = evening === null ? undefined : backDeed;
    const trialAside = canGoLive ? startDeed(true, false) : undefined;

    return {
      context,
      go: canGoLive ? startGo(false, false) : startGo(true, !canTry),
      secondary: back ?? trialAside,
    };
  };

  const qrAction: KkQuietScreenAction = {
    id: 'qr-code',
    label: QR_TITLE,
    icon: 'qr',
    link: { to: QR_PATH },
    onSelect: () => {
      void navigate({ to: QR_PATH });
    },
  };

  const endAction: KkScreenActions = [
    qrAction,
    {
      id: 'end',
      label: END_LABEL,
      icon: 'close',
      onSelect: () => {
        setEndOpen(true);
      },
    },
  ];

  const trialAgainAction: KkScreenActions = [
    qrAction,
    {
      id: 'trial-again',
      label: TRIAL_START_LABEL,
      icon: 'replay',
      onSelect: () => {
        deskWrite.mutate({ kind: 'start', eventId, trial: true }, markRefused);
      },
    },
  ];

  const actionsOf = (shown: LiveDirectionEvent | undefined): KkScreenActions => {
    const evening = shown?.evening ?? null;

    if (isRunning(evening)) {
      return endAction;
    }

    return isEndedTrial(evening) ? trialAgainAction : [qrAction];
  };

  return {
    read,
    title: event?.title ?? LIVE_DIRECTION_TITLE,
    desk,
    controls: event === undefined || desk === undefined ? undefined : controlsOf(event, desk),
    actions: actionsOf(event),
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
