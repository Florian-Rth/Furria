import { useEffect, useRef } from 'react';
import { performFilmAction } from './film-action';
import type { FilmPlayerContextValue } from './film-player-context';

const ACTION_KEYS = new Set([' ', 'Enter', 'ArrowRight']);
const NATIVE_KEYS = new Set([' ', 'Enter']);
const HOLD_KEY = ' ';
const NO_KEY = '';

const isControl = (target: EventTarget | null): boolean =>
  target instanceof HTMLButtonElement ||
  target instanceof HTMLAnchorElement ||
  target instanceof HTMLInputElement ||
  (target instanceof HTMLElement && target.getAttribute('role') === 'button');

export const useFilmKeys = (context: FilmPlayerContextValue, exploring: boolean): void => {
  const latest = useRef({ context, exploring });

  useEffect(() => {
    latest.current = { context, exploring };
  });

  useEffect(() => {
    let pressedKey = NO_KEY;
    const pressKeyOf = (gate: FilmPlayerContextValue['snapshot']['gate']): string =>
      gate === 'hold' ? HOLD_KEY : NO_KEY;
    const onKeyUp = (event: KeyboardEvent): void => {
      if (pressedKey === NO_KEY || event.key !== pressedKey) {
        return;
      }
      pressedKey = NO_KEY;
      event.preventDefault();
      latest.current.context.film.press(false, 'key');
    };
    const onBlur = (): void => {
      if (pressedKey === NO_KEY) {
        return;
      }
      pressedKey = NO_KEY;
      latest.current.context.film.press(false, 'slip');
    };
    const onKey = (event: KeyboardEvent): void => {
      const { context: current, exploring: inExplore } = latest.current;
      const { film, snapshot, revealed, sheets } = current;
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        inExplore ||
        sheets.chapters ||
        sheets.pause
      ) {
        return;
      }
      const pressKey = pressKeyOf(snapshot.gate);
      if (pressKey !== NO_KEY && event.key === pressKey && snapshot.mode === 'stopped') {
        if (NATIVE_KEYS.has(event.key) && isControl(event.target)) {
          return;
        }
        event.preventDefault();
        pressedKey = pressKey;
        film.press(true, 'key');
        return;
      }
      if (ACTION_KEYS.has(event.key)) {
        if (NATIVE_KEYS.has(event.key) && isControl(event.target)) {
          return;
        }
        event.preventDefault();
        performFilmAction(film, snapshot, revealed);
        return;
      }
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          film.back();
          return;
        case 'p':
        case 'P':
          if (snapshot.mode === 'paused') {
            film.resume();
          } else {
            film.pause();
          }
          return;
        case 'k':
        case 'K':
          if (snapshot.mode !== 'ready') {
            sheets.openChapters();
          }
          return;
        default:
          return;
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('keyup', onKeyUp);
    };
  }, []);
};
