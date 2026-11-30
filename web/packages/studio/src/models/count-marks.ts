import type { CountMark } from '@furria/studio/music-timeline';

export const countEightsOf = (marks: readonly CountMark[]): number[] => {
  let eight = 0;

  return marks.map((mark, index) => {
    const previous = marks[index - 1];
    if (previous === undefined || mark.count <= previous.count) {
      eight += 1;
    }

    return eight;
  });
};
