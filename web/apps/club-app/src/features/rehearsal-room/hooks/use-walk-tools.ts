import type { WalkEdge } from '@furria/studio/step-walks';
import {
  countsMovedOf,
  walkRemoved,
  walkWindowMoved,
  walkWindowOf,
} from '@furria/studio/step-walks';
import type { KkRehearsalEditorMove } from '@furria/ui/KkRehearsalEditor';
import { useEditor } from '../edit-context';
import {
  NO_WALK,
  WALK,
  WALK_REMOVED,
  walkEarlierLabelOf,
  walkEdgeLabelOf,
  walkEdgeTextOf,
  walkLaterLabelOf,
  walkMovedTextOf,
  walkTitleOf,
  walkWindowFactOf,
} from '../edit-copy';
import { useFormation } from '../formation-context';
import type { RailStill } from '../formation-view';
import { longestWalkMetresOf, railStillOf } from '../formation-view';
import { walkSpanOf } from '../walk-span';
import type { TileAction } from './use-formation-tools';

const EARLIER = -1;
const LATER = 1;

export interface WalkShift {
  text: string;
  label: string;
  earlier: KkRehearsalEditorMove;
  later: KkRehearsalEditorMove;
}

export interface WalkTools {
  title: string;
  number: number | null;
  fact: string;
  stills: readonly RailStill[];
  start: WalkShift;
  end: WalkShift;
  removeWalk: TileAction;
  leave: () => void;
}

export const useWalkTools = (): WalkTools => {
  const { paths, countMarks, player } = useEditor().playback;
  const { pictures, stills, walk, commit, showWalk, leave } = useFormation();
  const { current } = pictures;
  const { picture } = current;
  const room = picture.walkRoom;

  const moveOf = (edge: WalkEdge, counts: number, label: string): KkRehearsalEditorMove => {
    const tracks = walkWindowMoved(paths, picture, edge, counts, countMarks);
    if (walk === null || room === null || tracks.size === 0) {
      return { label, onPress: null };
    }
    const movedTo = countsMovedOf(walk[edge], counts, countMarks, room);

    return {
      label,
      onPress: () => {
        commit(tracks, walkMovedTextOf(edge, counts));
        player.pause();
        player.seek(movedTo);
      },
    };
  };
  const shiftOf = (edge: WalkEdge): WalkShift => ({
    text: walkEdgeTextOf(edge),
    label: walkEdgeLabelOf(edge),
    earlier: moveOf(edge, EARLIER, walkEarlierLabelOf(edge)),
    later: moveOf(edge, LATER, walkLaterLabelOf(edge)),
  });

  return {
    title: WALK,
    number: current.number,
    fact:
      walk === null
        ? NO_WALK
        : walkWindowFactOf(
            walkSpanOf(walk, picture.at, countMarks),
            current.number,
            longestWalkMetresOf(paths, picture),
          ),
    stills: stills.flatMap((still) => {
      const { stepId } = still.entry.picture;

      return walkWindowOf(paths, still.entry.picture) === null
        ? []
        : [
            {
              ...railStillOf(still, still.current ? 'current' : 'plain', () => {
                showWalk(stepId);
              }),
              label: walkTitleOf(still.entry.number, still.entry.title),
            },
          ];
    }),
    start: shiftOf('start'),
    end: shiftOf('end'),
    removeWalk: {
      locked: walk === null,
      press: () => {
        commit(walkRemoved(paths, picture), WALK_REMOVED);
        leave();
      },
    },
    leave,
  };
};
