import type { PinFilmSnapshot } from '../../../../engine/film/film-store';
import type { PinPointerKind } from '../../../../pin-player-copy';
import {
  PIN_GATE_AGAIN,
  PIN_GATE_HINTS,
  PIN_GATE_KEYS,
  PIN_HELPER_LINES,
  PIN_KEYS_HINT,
} from '../../../../pin-player-copy';
import { useFilmPlayer } from './film-player-context';
import { useFinePointer } from './use-fine-pointer';

export type FilmHelperTone = 'primary' | 'secondary';

export interface FilmHelper {
  text: string;
  sub: string;
  counter: boolean;
  tone: FilmHelperTone;
}

const NONE = '';

export const filmHelperOf = (snapshot: PinFilmSnapshot, pointer: PinPointerKind): FilmHelper => {
  const gate = snapshot.gate ?? 'tap';
  const counter = snapshot.counting;
  const shown = (text: string, sub: string = NONE): FilmHelper => ({
    text,
    sub: counter ? NONE : sub,
    counter,
    tone: 'primary',
  });
  const { helper } = snapshot;
  switch (helper) {
    case 'gate-hint':
      return shown(PIN_GATE_HINTS[gate][pointer], pointer === 'mouse' ? PIN_GATE_KEYS[gate] : NONE);
    case 'gate-again':
      return shown(PIN_GATE_AGAIN[gate][pointer]);
    case 'gate-counter':
      return shown(NONE);
    case null:
      return {
        text: snapshot.stopKind === 'read' && pointer === 'mouse' ? PIN_KEYS_HINT : NONE,
        sub: NONE,
        counter: false,
        tone: 'secondary',
      };
    default:
      return shown(PIN_HELPER_LINES[helper]);
  }
};

export const useFilmHelper = (): FilmHelper => {
  const { snapshot } = useFilmPlayer();
  const finePointer = useFinePointer();
  return filmHelperOf(snapshot, finePointer ? 'mouse' : 'touch');
};
