import type { ElementType } from 'react';
import type { KkIconName } from '../KkIcon';

export type KkLiveDeskMode = 'live' | 'trial' | 'quiet';

export type KkLiveDeskSegment = 'done' | 'now' | 'next' | 'coming';

export interface KkLiveDeskSegmentCell {
  key: string;
  state: KkLiveDeskSegment;
}

export type KkLiveDeskCallTone = 'called' | 'waiting' | 'quiet';

export interface KkLiveDeskCall {
  tone: KkLiveDeskCallTone;
  text: string;
}

export type KkLiveDeskArea = 'order' | 'stage';

export type KkLiveDeskPlacement = 'column' | 'foot';

export interface KkLiveDeskLink {
  label: string;
  shortLabel: string;
  icon: KkIconName;
  component: ElementType;
  to: string;
  params?: Record<string, string>;
}

export interface KkLiveDeskGo {
  eyebrow: string | null;
  label: string;
  detail: string | null;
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

export type KkLiveDeskMoreTone = 'default' | 'danger';

export interface KkLiveDeskMoreItem {
  id: string;
  label: string;
  icon: KkIconName;
  tone: KkLiveDeskMoreTone;
  onSelect: () => void;
}
