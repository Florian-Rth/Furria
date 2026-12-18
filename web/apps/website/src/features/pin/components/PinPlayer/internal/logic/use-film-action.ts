import type { MouseEvent, RefCallback } from 'react';
import { useEffect, useRef, useState } from 'react';
import type { PinActionId } from '../../../../film/film-types';
import { PIN_ACTION_LABELS } from '../../../../pin-player-copy';
import { performFilmAction } from './film-action';
import { useFilmPlayer } from './film-player-context';
import { useFilmVar } from './use-film-var';

const FOCUS_SETTLE_MS = 400;
const ASSISTIVE_CLICK = 0;

const lostFocus = (): boolean => {
  const focused = document.activeElement;
  return (
    focused === null ||
    focused === document.body ||
    focused.closest('[aria-hidden="true"]') !== null
  );
};

export interface FilmActionState {
  label: string;
  action: PinActionId | null;
  live: boolean;
  holding: string;
  onAct: (event: MouseEvent<HTMLElement>) => void;
  pillRef: RefCallback<HTMLElement>;
}

export const useFilmAction = (): FilmActionState => {
  const { film, snapshot, revealed, exploring, sheets } = useFilmPlayer();
  const { action, mode } = snapshot;
  const fillRef = useFilmVar('--pin-shot-p');
  const gateRef = useFilmVar('--pin-gate-p');
  const autoRef = useFilmVar('--pin-auto');
  const pill = useRef<HTMLElement | null>(null);
  const focusOwed = useRef(false);
  const resting = mode === 'stopped' || mode === 'ended';
  const away = sheets.chapters || sheets.pause || exploring;

  useEffect(() => {
    if (away) {
      focusOwed.current = true;
      return undefined;
    }
    if (resting) {
      focusOwed.current = snapshot.atEnd;
      pill.current?.focus({ preventScroll: true });
      return undefined;
    }
    if (!focusOwed.current) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      focusOwed.current = false;
      if (lostFocus()) {
        pill.current?.focus({ preventScroll: true });
      }
    }, FOCUS_SETTLE_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [away, resting, mode, snapshot.atEnd, snapshot.shotId]);

  const [pillRef] = useState(
    (): RefCallback<HTMLElement> => (element) => {
      pill.current = element;
      const releases = [fillRef(element), gateRef(element), autoRef(element)];
      return () => {
        pill.current = null;
        for (const release of releases) {
          if (typeof release === 'function') {
            release();
          }
        }
      };
    },
  );

  return {
    label: action === null ? PIN_ACTION_LABELS.next : PIN_ACTION_LABELS[action],
    action,
    live: snapshot.actionLive && action !== null,
    holding: snapshot.holding ? 'true' : 'false',
    onAct: (event) => {
      if (
        snapshot.stopKind === 'gate' &&
        snapshot.gate === 'hold' &&
        event.detail !== ASSISTIVE_CLICK
      ) {
        return;
      }
      performFilmAction(film, snapshot, revealed);
    },
    pillRef,
  };
};
