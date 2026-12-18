import type { RefCallback } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useFilmPlayer } from './film-player-context';

const PRIMARY_BUTTON = 0;
const NO_POINTER = -1;
const POINTER_CLICK = 1;
const SLACK_SPACING = 3;

const slackOf = (element: HTMLElement): number => {
  const unit = Number.parseFloat(getComputedStyle(element).getPropertyValue('--mui-spacing'));
  return Number.isFinite(unit) ? unit * SLACK_SPACING : element.offsetHeight / 2;
};

const atHoldGate = (gate: string | null, stopKind: string | null): boolean =>
  gate === 'hold' && stopKind === 'gate';

export const useFilmHold = (): RefCallback<HTMLElement> => {
  const { film, snapshot } = useFilmPlayer();
  const latest = useRef({ film, hold: atHoldGate(snapshot.gate, snapshot.stopKind) });

  useEffect(() => {
    latest.current = { film, hold: atHoldGate(snapshot.gate, snapshot.stopKind) };
  });

  const [ref] = useState(
    (): RefCallback<HTMLElement> => (anchor) => {
      const element = anchor?.parentElement ?? null;
      if (element === null) {
        return undefined;
      }
      let pointer = NO_POINTER;
      let bounds = { left: 0, top: 0, right: 0, bottom: 0 };
      let keyHolding = false;
      let swallowClick = false;
      const atHold = (): boolean => latest.current.hold;
      const lift = (event: PointerEvent): void => {
        if (event.pointerId !== pointer) {
          return;
        }
        pointer = NO_POINTER;
        latest.current.film.press(false, 'pointer');
      };
      const slip = (event: PointerEvent): void => {
        if (event.pointerId !== pointer) {
          return;
        }
        pointer = NO_POINTER;
        latest.current.film.press(false, 'slip');
      };
      const onDown = (event: PointerEvent): void => {
        swallowClick = atHold();
        if (!atHold() || event.button !== PRIMARY_BUTTON || pointer !== NO_POINTER) {
          return;
        }
        pointer = event.pointerId;
        const rect = element.getBoundingClientRect();
        const pad = slackOf(element);
        bounds = {
          left: rect.left - pad,
          top: rect.top - pad,
          right: rect.right + pad,
          bottom: rect.bottom + pad,
        };
        element.setPointerCapture(event.pointerId);
        latest.current.film.press(true, 'pointer');
      };
      const onMove = (event: PointerEvent): void => {
        if (event.pointerId !== pointer) {
          return;
        }
        const outside =
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom;
        if (outside) {
          slip(event);
        }
      };
      const onClickCapture = (event: MouseEvent): void => {
        if (!swallowClick || event.detail < POINTER_CLICK) {
          return;
        }
        swallowClick = false;
        event.preventDefault();
        event.stopImmediatePropagation();
      };
      const onContextMenu = (event: Event): void => {
        event.preventDefault();
      };
      const onTouchMove = (event: TouchEvent): void => {
        if (atHold()) {
          event.preventDefault();
        }
      };
      const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key !== ' ' || !atHold()) {
          return;
        }
        event.preventDefault();
        if (!event.repeat && !keyHolding) {
          keyHolding = true;
          latest.current.film.press(true, 'key');
        }
      };
      const onKeyUp = (event: KeyboardEvent): void => {
        if (event.key !== ' ' || !keyHolding) {
          return;
        }
        event.preventDefault();
        keyHolding = false;
        latest.current.film.press(false, 'key');
      };
      const onBlur = (): void => {
        if (keyHolding) {
          keyHolding = false;
          latest.current.film.press(false, 'slip');
        }
      };
      element.addEventListener('pointerdown', onDown);
      element.addEventListener('pointermove', onMove);
      element.addEventListener('pointerup', lift);
      element.addEventListener('pointercancel', slip);
      element.addEventListener('lostpointercapture', slip);
      element.addEventListener('click', onClickCapture, { capture: true });
      element.addEventListener('contextmenu', onContextMenu);
      element.addEventListener('touchmove', onTouchMove, { passive: false });
      element.addEventListener('keydown', onKeyDown);
      element.addEventListener('keyup', onKeyUp);
      element.addEventListener('blur', onBlur);
      window.addEventListener('blur', onBlur);
      return () => {
        element.removeEventListener('pointerdown', onDown);
        element.removeEventListener('pointermove', onMove);
        element.removeEventListener('pointerup', lift);
        element.removeEventListener('pointercancel', slip);
        element.removeEventListener('lostpointercapture', slip);
        element.removeEventListener('click', onClickCapture, { capture: true });
        element.removeEventListener('contextmenu', onContextMenu);
        element.removeEventListener('touchmove', onTouchMove);
        element.removeEventListener('keydown', onKeyDown);
        element.removeEventListener('keyup', onKeyUp);
        element.removeEventListener('blur', onBlur);
        window.removeEventListener('blur', onBlur);
      };
    },
  );
  return ref;
};
