export const PIN_SECTION_IDS = [
  'opening',
  'flight',
  'picture',
  'printer',
  'hollow-handle',
  'backbone',
  'print',
  'bath',
  'saga',
  'metals',
  'colour',
  'explode',
  'universe',
  'specs',
] as const;

export type PinSectionId = (typeof PIN_SECTION_IDS)[number];

export type PinGrade = 'neutral' | 'cool' | 'cold' | 'warm';

export type PinCopyLayout = 'split' | 'lower-third' | 'top' | 'under' | 'flow';

export type PinAct = 0 | 1 | 2 | 3 | 4 | 5;

export interface PinSection {
  id: PinSectionId;
  lengthInScreens: number;
  act: PinAct;
  grade: PinGrade;
  copyLayout: PinCopyLayout;
}

export const PIN_SECTIONS: readonly PinSection[] = [
  { id: 'opening', lengthInScreens: 1.5, act: 0, grade: 'neutral', copyLayout: 'split' },
  { id: 'flight', lengthInScreens: 2, act: 0, grade: 'neutral', copyLayout: 'lower-third' },
  { id: 'picture', lengthInScreens: 2.5, act: 1, grade: 'neutral', copyLayout: 'split' },
  { id: 'printer', lengthInScreens: 1.5, act: 2, grade: 'cool', copyLayout: 'split' },
  { id: 'hollow-handle', lengthInScreens: 1, act: 2, grade: 'cool', copyLayout: 'split' },
  { id: 'backbone', lengthInScreens: 1.5, act: 2, grade: 'cool', copyLayout: 'split' },
  { id: 'print', lengthInScreens: 2, act: 2, grade: 'cool', copyLayout: 'top' },
  { id: 'bath', lengthInScreens: 1.5, act: 3, grade: 'cold', copyLayout: 'split' },
  { id: 'saga', lengthInScreens: 2.5, act: 3, grade: 'cold', copyLayout: 'split' },
  { id: 'metals', lengthInScreens: 2, act: 3, grade: 'cold', copyLayout: 'under' },
  { id: 'colour', lengthInScreens: 1.5, act: 4, grade: 'warm', copyLayout: 'split' },
  { id: 'explode', lengthInScreens: 3.5, act: 5, grade: 'warm', copyLayout: 'split' },
  { id: 'universe', lengthInScreens: 2, act: 5, grade: 'warm', copyLayout: 'split' },
  { id: 'specs', lengthInScreens: 1.5, act: 5, grade: 'warm', copyLayout: 'flow' },
];

export const PIN_ACT_COUNT = 5;

export const PIN_SPECS_STAGE_WINDOW = 0.3;

export const PIN_SPECS_LEAD_SCREENS = 1;

export const PIN_SPECS_DESKTOP_LEAD_SCREENS = 1;

export const PIN_TRUE_SIZE_LEAD_SCREENS = 1.5;

export const PIN_TRUE_SIZE_COPY_IN: readonly [number, number] = [0, 0.1];

export const PIN_TRUE_SIZE_COPY_OUT: readonly [number, number] = [0.32, 0.48];

export const PIN_TRUE_SIZE_GLIDE: readonly [number, number] = [0.46, 0.95];
