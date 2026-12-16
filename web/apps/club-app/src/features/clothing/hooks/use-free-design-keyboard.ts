import { useEffect, useEffectEvent } from 'react';
import type { FreeKeyCommand } from '../free-design-keys';
import { freeKeyCommandOf } from '../free-design-keys';

const FIELD_TAGS: readonly string[] = ['INPUT', 'TEXTAREA', 'SELECT'];
const DIALOG_SELECTOR = '[role="dialog"]';

const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || FIELD_TAGS.includes(target.tagName));

const isInDialog = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest(DIALOG_SELECTOR) !== null;

export const useFreeDesignKeyboard = (
  enabled: boolean,
  onCommand: (command: FreeKeyCommand) => boolean,
  onRelease: () => void,
): void => {
  const press = useEffectEvent((event: KeyboardEvent): void => {
    if (event.defaultPrevented) {
      return;
    }
    const command = freeKeyCommandOf({
      key: event.key,
      modKey: event.ctrlKey || event.metaKey,
      altKey: event.altKey,
      shiftKey: event.shiftKey,
      inField: isTypingTarget(event.target) || isInDialog(event.target),
      onCanvas: event.target === document.body || event.target instanceof SVGElement,
    });
    if (command !== null && onCommand(command)) {
      event.preventDefault();
    }
  });
  const release = useEffectEvent((event: KeyboardEvent): void => {
    if (!isTypingTarget(event.target)) {
      onRelease();
    }
  });

  useEffect(() => {
    if (!enabled) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      press(event);
    };
    const onKeyUp = (event: KeyboardEvent): void => {
      release(event);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [enabled]);
};
