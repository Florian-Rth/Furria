import type { KkIconName } from '../KkIcon';

export type KkLiveDeskMode = 'live' | 'trial' | 'quiet';

export type KkLiveDeskSegment = 'done' | 'now' | 'next' | 'coming';

export interface KkLiveDeskSegmentCell {
  key: string;
  state: KkLiveDeskSegment;
}

export type KkLiveDeskCallTone = 'called' | 'waiting' | 'quiet';

export type KkLiveDeskArea = 'status' | 'order' | 'center' | 'side';

export type KkLiveDeskPlacement = 'column' | 'foot';

export interface KkLiveDeskFact {
  key: string;
  icon: KkIconName;
  text: string;
}

export interface KkLiveDeskEffect {
  key: string;
  icon: KkIconName;
  text: string;
  fact?: string;
}

export interface KkLiveDeskGo {
  eyebrow: string | null;
  label: string;
  icon: KkIconName;
  loading: boolean;
  disabled: boolean;
  onSelect: () => void;
}

export interface KkLiveDeskDeed {
  label: string;
  icon: KkIconName;
  loading: boolean;
  disabled: boolean;
  onSelect: () => void;
}

export type KkLiveDeskContextTone = 'quiet' | 'consequence';

export interface KkLiveDeskContext {
  text: string;
  tone: KkLiveDeskContextTone;
}
