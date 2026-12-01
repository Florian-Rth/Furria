import type { Studio } from '../models/studio-schemas';

export type IdMap = ReadonlyMap<number, number>;

export const NO_IDS: IdMap = new Map();

export const isLocalId = (id: number): boolean => id < 0;

export const serverIdOf = (ids: IdMap, id: number): number | null =>
  ids.get(id) ?? (isLocalId(id) ? null : id);

export const withLearnedId = (ids: IdMap, localId: number, serverId: number): IdMap =>
  new Map([...ids, [localId, serverId]]);

type Rename = (id: number) => number;

const localOf =
  (ids: IdMap): Rename =>
  (id) => {
    for (const [local, server] of ids) {
      if (server === id) {
        return local;
      }
    }

    return id;
  };

const serverOf =
  (ids: IdMap): Rename =>
  (id) =>
    ids.get(id) ?? id;

const renamedStudioOf = <TStudio extends Studio>(studio: TStudio, step: Rename): TStudio => ({
  ...studio,
  steps: studio.steps.map((known) => ({ ...known, stepId: step(known.stepId) })),
});

export const localStudioOf = <TStudio extends Studio>(studio: TStudio, ids: IdMap): TStudio =>
  renamedStudioOf(studio, localOf(ids));

export const serverStudioOf = <TStudio extends Studio>(studio: TStudio, ids: IdMap): TStudio =>
  renamedStudioOf(studio, serverOf(ids));
