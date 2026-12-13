import { useKkNotice } from '@furria/ui/KkNotice';
import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import { useLiveDirectionEventQuery } from '../api';
import { toAddedNotice } from '../live-direction-copy';
import type { AddSection, LiveDeskRead } from '../live-direction-view';
import { addSectionsOf, deskOriginOf, isRunning, liveDeskReadOf } from '../live-direction-view';
import { upcomingActIdsOf, withActAppended } from '../live-order';
import type { AddableAct } from '../schemas';
import { useLiveUpcomingSend } from './use-live-upcoming-send';

export type LiveAddRead =
  | Exclude<LiveDeskRead, { kind: 'shown' }>
  | { kind: 'notLive' }
  | { kind: 'empty' }
  | { kind: 'shown'; sections: AddSection[] };

export interface LiveAddControl {
  read: LiveAddRead;
  origin: KkScreenOrigin;
  busy: boolean;
  add: (act: AddableAct) => void;
  isRetrying: boolean;
  retry: () => void;
}

export const useLiveAdd = (eventId: number): LiveAddControl => {
  const query = useLiveDirectionEventQuery(eventId);
  const { busy, send } = useLiveUpcomingSend(eventId);
  const raiseNotice = useKkNotice();
  const navigate = useNavigate();
  const event = query.data;
  const desk = liveDeskReadOf(event, query.error);
  const origin = deskOriginOf(event, eventId);

  const readOf = (): LiveAddRead => {
    if (desk.kind !== 'shown') {
      return desk;
    }
    if (!isRunning(desk.event.evening)) {
      return { kind: 'notLive' };
    }

    const sections = addSectionsOf(desk.event.addableActs);

    return sections.length === 0 ? { kind: 'empty' } : { kind: 'shown', sections };
  };

  const add = (act: AddableAct): void => {
    send(
      (current) => withActAppended(upcomingActIdsOf(current.lines), act.actId),
      () => {
        raiseNotice({ tone: 'success', message: toAddedNotice(act.name) });
        void navigate({ to: '/live-direction/$eventId', params: { eventId: String(eventId) } });
      },
    );
  };

  return {
    read: readOf(),
    origin,
    busy,
    add,
    isRetrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
  };
};
