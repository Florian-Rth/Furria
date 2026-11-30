import { useEditor } from '../edit-context';
import {
  DANCE_END,
  pictureTitleOf,
  placedFactOf,
  WALK,
  WALK_IN,
  walkingFactOf,
} from '../edit-copy';
import { useFormation } from '../formation-context';
import type { RailStill } from '../formation-view';
import { railStillOf } from '../formation-view';
import { walkSpanOf } from '../walk-span';

export interface TileAction {
  locked: boolean;
  press: () => void;
}

export interface FormationWalkTile extends TileAction {
  text: string;
}

export interface FormationTools {
  title: string;
  number: number | null;
  fact: string;
  stills: readonly RailStill[];
  shapesLocked: boolean;
  copyLocked: boolean;
  wayLocked: boolean;
  walk: FormationWalkTile;
  menuOpen: boolean;
  openShapes: () => void;
  openCopy: () => void;
  openWay: () => void;
  openMenu: () => void;
  leave: () => void;
}

const IGNORE = (): void => undefined;

export const useFormationTools = (): FormationTools => {
  const { countMarks } = useEditor().playback;
  const {
    pictures,
    stills,
    spotIds,
    placedIds,
    walk,
    sheet,
    openSheet,
    openWay,
    walkIn,
    openWalk,
    show,
    leave,
  } = useFormation();
  const { current } = pictures;
  const walkTile =
    walkIn === null && openWalk !== null
      ? { text: WALK, locked: false, press: openWalk }
      : { text: WALK_IN, locked: walkIn === null, press: walkIn ?? IGNORE };

  return {
    title: current.number === null ? DANCE_END : pictureTitleOf(current.title),
    number: current.number,
    fact:
      walk === null
        ? placedFactOf(placedIds.length, spotIds.length)
        : walkingFactOf(walkSpanOf(walk, current.picture.at, countMarks)),
    stills: stills.map((still) =>
      railStillOf(still, still.current ? 'current' : 'plain', () => {
        show(still.entry.picture.stepId);
      }),
    ),
    shapesLocked: spotIds.length === 0,
    copyLocked: pictures.all.length < 2 || spotIds.length === 0,
    wayLocked: openWay === null,
    walk: walkTile,
    menuOpen: sheet === 'menu',
    openShapes: () => {
      openSheet('shapes');
    },
    openCopy: () => {
      openSheet('copy');
    },
    openWay: () => {
      openWay?.();
    },
    openMenu: () => {
      openSheet('menu');
    },
    leave,
  };
};
