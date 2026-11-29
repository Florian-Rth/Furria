import type { StagePoint } from './choreography-motion';

const UNREACHED = Number.POSITIVE_INFINITY;

const wayLengthOf = (from: StagePoint, to: StagePoint): number =>
  Math.hypot(from.rightMetres - to.rightMetres, from.backMetres - to.backMetres);

interface Potentials {
  rows: number[];
  columns: number[];
  rowOfColumn: number[];
  previous: number[];
}

const augmentFrom = (
  costs: readonly (readonly number[])[],
  row: number,
  state: Potentials,
): void => {
  const columnCount = state.columns.length - 1;
  const slack = Array.from({ length: columnCount + 1 }, () => UNREACHED);
  const visited = Array.from({ length: columnCount + 1 }, () => false);
  let column = 0;
  state.rowOfColumn[0] = row;

  do {
    visited[column] = true;
    const current = state.rowOfColumn[column] ?? 0;
    let delta = UNREACHED;
    let next = 0;

    for (let candidate = 1; candidate <= columnCount; candidate += 1) {
      if (!visited[candidate]) {
        const reduced =
          (costs[current - 1]?.[candidate - 1] ?? UNREACHED) -
          (state.rows[current] ?? 0) -
          (state.columns[candidate] ?? 0);
        if (reduced < (slack[candidate] ?? UNREACHED)) {
          slack[candidate] = reduced;
          state.previous[candidate] = column;
        }
        if ((slack[candidate] ?? UNREACHED) < delta) {
          delta = slack[candidate] ?? UNREACHED;
          next = candidate;
        }
      }
    }

    for (let candidate = 0; candidate <= columnCount; candidate += 1) {
      if (visited[candidate]) {
        const owner = state.rowOfColumn[candidate] ?? 0;
        state.rows[owner] = (state.rows[owner] ?? 0) + delta;
        state.columns[candidate] = (state.columns[candidate] ?? 0) - delta;
      } else {
        slack[candidate] = (slack[candidate] ?? UNREACHED) - delta;
      }
    }
    column = next;
  } while ((state.rowOfColumn[column] ?? 0) !== 0);

  do {
    const before = state.previous[column] ?? 0;
    state.rowOfColumn[column] = state.rowOfColumn[before] ?? 0;
    column = before;
  } while (column !== 0);
};

export const shortestAssignmentOf = (
  from: readonly StagePoint[],
  to: readonly StagePoint[],
): number[] => {
  if (from.length > to.length) {
    return from.map(() => -1);
  }

  const costs = from.map((origin) => to.map((target) => wayLengthOf(origin, target)));
  const state: Potentials = {
    rows: Array.from({ length: from.length + 1 }, () => 0),
    columns: Array.from({ length: to.length + 1 }, () => 0),
    rowOfColumn: Array.from({ length: to.length + 1 }, () => 0),
    previous: Array.from({ length: to.length + 1 }, () => 0),
  };

  for (let row = 1; row <= from.length; row += 1) {
    augmentFrom(costs, row, state);
  }

  const assignment = from.map(() => -1);
  state.rowOfColumn.forEach((row, column) => {
    if (row > 0 && column > 0) {
      assignment[row - 1] = column - 1;
    }
  });

  return assignment;
};
