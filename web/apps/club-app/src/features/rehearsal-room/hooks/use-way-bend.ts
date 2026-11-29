import type { SpotPath, TimedKeyframe } from '@furria/studio/choreography-motion';
import type { StageShare } from '@furria/studio/stage-zoom';
import { bentMoveOf, sameTrack, stagePointOfShare } from '@furria/studio/studio-movement';
import { useRef, useState } from 'react';
import { useEditor } from '../edit-context';
import { WAY_BENT } from '../edit-copy';
import { useFormation } from '../formation-context';

interface Bend {
  path: SpotPath;
  index: number;
  placed: readonly TimedKeyframe[] | null;
}

export interface BentWay {
  path: SpotPath;
  index: number;
}

export interface WayBend {
  bent: BentWay | null;
  grab: (path: SpotPath, index: number) => void;
  drag: (share: StageShare) => void;
  release: () => boolean;
  cancel: () => boolean;
}

export const useWayBend = (): WayBend => {
  const { playback } = useEditor();
  const { player, stage } = playback;
  const { commit } = useFormation();
  const bending = useRef<Bend | null>(null);
  const [bent, setBent] = useState<BentWay | null>(null);

  return {
    bent,
    grab: (path, index) => {
      player.pause();
      bending.current = { path, index, placed: null };
    },
    drag: (share) => {
      const held = bending.current;
      if (held === null) {
        return;
      }
      const keyframes = bentMoveOf(
        held.path.keyframes,
        held.index,
        stagePointOfShare(share, stage),
        stage,
      );
      held.placed = keyframes;
      setBent({ path: { spotId: held.path.spotId, keyframes }, index: held.index });
    },
    release: () => {
      const held = bending.current;
      bending.current = null;
      setBent(null);
      if (held?.placed && !sameTrack(held.placed, held.path.keyframes)) {
        commit(new Map([[held.path.spotId, held.placed]]), WAY_BENT);
      }
      return held !== null;
    },
    cancel: () => {
      const held = bending.current;
      bending.current = null;
      setBent(null);
      return held !== null;
    },
  };
};
