import type { PinSectionId } from '../pin-sections';

export type PinChapterId = 'besen' | 'bild' | 'licht' | 'metall' | 'farbe' | 'stueck';

export type PinShotKind = 'flow' | 'read' | 'gate';

export type PinShotEase = 'linear' | 'inOutSine' | 'inOutCubic' | 'outCubic' | 'inQuad';

export type PinActionId =
  | 'start'
  | 'next'
  | 'hold'
  | 'expose'
  | 'power'
  | 'resume'
  | 'retry'
  | 'explore'
  | 'replay';

export interface PinFilmCard {
  eyebrow?: string;
  headline?: string;
  poster?: string;
  line?: string;
}

export type PinGateKind = 'hold' | 'tap';

export interface PinGateCounter {
  kind: 'plate-time';
  minutes: number;
}

export type PinGate =
  | { kind: 'hold'; action: PinActionId; seconds: number; counter?: PinGateCounter }
  | { kind: 'tap'; action: PinActionId; steps: readonly number[]; counter?: PinGateCounter };

export interface PinShot {
  id: string;
  section: PinSectionId;
  from: number;
  to: number;
  seconds: number;
  kind: PinShotKind;
  ease?: PinShotEase;
  hold?: boolean;
  card?: PinFilmCard;
  gate?: PinGate;
  chrome?: 'breath';
  waitForPlays?: boolean;
  fixedLength?: boolean;
}
