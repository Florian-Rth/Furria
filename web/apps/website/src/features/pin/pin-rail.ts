import type { PinSection, PinSectionId } from './pin-sections';
import { PIN_ACT_COUNT, PIN_SECTIONS } from './pin-sections';

const STORY: readonly PinSection[] = PIN_SECTIONS.filter((section) => section.id !== 'specs');

const STORY_LENGTH = STORY.reduce((sum, section) => sum + section.lengthInScreens, 0);

const startOf = (index: number): number =>
  STORY.slice(0, index).reduce((sum, section) => sum + section.lengthInScreens, 0) / STORY_LENGTH;

export const PIN_RAIL_TICKS: readonly number[] = Array.from({ length: PIN_ACT_COUNT }, (_, act) =>
  startOf(STORY.findIndex((section) => section.act === act + 1)),
);

export const PIN_RAIL_START = PIN_RAIL_TICKS[0] ?? 0;

const STORY_STARTS: readonly number[] = STORY.map((_, index) => startOf(index));

export const railProgressOf = (progress: ReadonlyMap<PinSectionId, number>): number => {
  let reached = 0;
  STORY.forEach((section, index) => {
    const raw = progress.get(section.id) ?? -1;
    if (raw >= 0) {
      reached =
        (STORY_STARTS[index] ?? 0) + (Math.min(raw, 1) * section.lengthInScreens) / STORY_LENGTH;
    }
  });
  return reached;
};
