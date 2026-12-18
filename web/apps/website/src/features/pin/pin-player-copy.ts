import type { PinHelperId } from './engine/film/film-store';
import type { PinActionId, PinGateCounter, PinGateKind } from './film/film-types';

export const PIN_ACTION_LABELS: Record<PinActionId, string> = {
  start: 'Starten',
  next: 'Weiter',
  hold: 'Festhalten',
  expose: 'Belichten',
  power: 'Strom an',
  resume: 'Fortsetzen',
  retry: 'Neu laden',
  explore: 'In die Hand nehmen',
  replay: 'Von vorn',
};

export const PIN_HELPER_LINES: Record<
  Exclude<PinHelperId, 'gate-hint' | 'gate-counter' | 'gate-again'>,
  string
> = {
  start: '',
  idle: 'Zum Fortfahren auf Weiter tippen.',
  paused: 'Angehalten.',
  offline: 'Das nächste Kapitel lädt nicht. Bitte die Verbindung prüfen.',
  'gate-short': 'Finger auf dem Knopf lassen.',
  'gate-short-key': 'Die Leertaste gedrückt halten.',
  'gate-released': 'Loslassen hält an.',
  'gate-auto-soon': 'Geht gleich von selbst weiter.',
  'gate-auto': 'Geht von selbst weiter.',
};

export type PinPointerKind = 'touch' | 'mouse';

export const PIN_GATE_HINTS: Record<PinGateKind, Record<PinPointerKind, string>> = {
  hold: { touch: 'Gedrückt halten.', mouse: 'Gedrückt halten.' },
  tap: { touch: 'Auf den Knopf tippen.', mouse: 'Auf den Knopf klicken.' },
};

export const PIN_GATE_AGAIN: Record<PinGateKind, Record<PinPointerKind, string>> = {
  hold: { touch: 'Wieder gedrückt halten.', mouse: 'Wieder gedrückt halten.' },
  tap: { touch: 'Noch einmal tippen.', mouse: 'Noch einmal klicken.' },
};

export const PIN_GATE_KEYS: Record<PinGateKind, string> = {
  hold: 'Oder die Leertaste gedrückt halten.',
  tap: 'Oder die Eingabetaste drücken.',
};

const clockFaceOf = (minutes: number): string =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

export const gateCounterTextOf = (counter: PinGateCounter, value: number): string =>
  `${clockFaceOf(value)} von ${clockFaceOf(counter.minutes)} Stunden`;

export const PIN_KEYS_HINT = 'Oder die Leertaste drücken.';

export const PIN_PLAYER_COPY = {
  back: 'Zurück',
  pause: 'Pause',
  chapters: 'Kapitel',
} as const;
