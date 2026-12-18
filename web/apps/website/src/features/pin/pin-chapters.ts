import { CHAPTER_1_SHOTS } from './film/chapter-1';
import type { PinChapterId, PinShot } from './film/film-types';
import type { PinSectionId } from './pin-sections';

export interface PinChapter {
  id: PinChapterId;
  name: string;
  stillSection: PinSectionId;
  load: () => Promise<readonly PinShot[]>;
}

export const PIN_CHAPTERS: readonly PinChapter[] = [
  {
    id: 'besen',
    name: 'Unser Pin',
    stillSection: 'opening',
    load: () => Promise.resolve(CHAPTER_1_SHOTS),
  },
  {
    id: 'bild',
    name: 'Die Vision',
    stillSection: 'picture',
    load: () => import('./scenes/act1/act1-scenes').then((chunk) => chunk.ACT1_FILM),
  },
  {
    id: 'licht',
    name: 'Der Druck',
    stillSection: 'print',
    load: () => import('./scenes/act2/act2-scenes').then((chunk) => chunk.ACT2_FILM),
  },
  {
    id: 'metall',
    name: 'Das Metall',
    stillSection: 'metals',
    load: () => import('./scenes/act3/act3-scenes').then((chunk) => chunk.ACT3_FILM),
  },
  {
    id: 'farbe',
    name: 'Die Farbe',
    stillSection: 'colour',
    load: () => import('./scenes/act45/act45-scenes').then((chunk) => chunk.ACT4_FILM),
  },
  {
    id: 'stueck',
    name: 'Das Ergebnis',
    stillSection: 'universe',
    load: () => import('./scenes/act45/act45-scenes').then((chunk) => chunk.ACT5_FILM),
  },
];

export const PIN_CHAPTER_COUNT = PIN_CHAPTERS.length;
