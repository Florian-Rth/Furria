import type { StagePoint } from '@furria/studio/choreography-motion';
import type { TimelineRange } from '@furria/studio/music-timeline';
import type { PictureMoves } from '@furria/studio/step-pictures';
import {
  anchoredTracksOf,
  pictureFormationOf,
  pictureTracksOf,
  wayStartFormationOf,
} from '@furria/studio/step-pictures';
import type { SpotTracks } from '@furria/studio/step-walks';
import { defaultWalkWindowOf, NO_TRACKS, walkInto, walkWindowOf } from '@furria/studio/step-walks';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import { pictureNameOf, scopeTextOf, walkedInTextOf } from '../edit-copy';
import type { CommonFacing, EditorPictures, FormationStill } from '../formation-view';
import {
  commonFacingOf,
  editorPicturesOf,
  firstNamesOf,
  formationStillsOf,
  pictureAtLineOf,
  pictureLineRoomOf,
  spotsByNumberOf,
} from '../formation-view';
import type { FormationSelection } from './use-formation-selection';
import { useFormationSelection } from './use-formation-selection';
import { usePictureLine } from './use-picture-line';

export type FormationSheet = 'shapes' | 'copy' | 'menu' | 'facing' | 'holders' | null;

export interface FormationMode {
  pictures: EditorPictures;
  stills: readonly FormationStill[];
  formation: ReadonlyMap<number, StagePoint>;
  wayStart: ReadonlyMap<number, StagePoint>;
  walk: TimelineRange | null;
  walkWindow: TimelineRange | null;
  spotIds: readonly number[];
  placedIds: readonly number[];
  scopeIds: readonly number[];
  placedScopeIds: readonly number[];
  scopeText: string;
  scopeFacing: CommonFacing;
  firstNames: ReadonlyMap<number, string | null>;
  selection: FormationSelection;
  sheet: FormationSheet;
  drawingSpotId: number | null;
  markDrawing: (spotId: number | null) => void;
  openSheet: (sheet: Exclude<FormationSheet, null>) => void;
  closeSheet: () => void;
  place: (moves: PictureMoves, text: string) => void;
  commit: (tracks: SpotTracks, text: string) => void;
  show: (stepId: number | null) => void;
  showAtLine: () => void;
  showWay: (stepId: number | null) => void;
  openWay: (() => void) | null;
  walkIn: (() => void) | null;
  openWalk: (() => void) | null;
  showWalk: (stepId: number | null) => void;
  leave: () => void;
}

const NO_FORMATION: ReadonlyMap<number, StagePoint> = new Map();

export const useFormationMode = (
  stepId: number | null,
  onLeave: () => void,
): FormationMode | null => {
  const { studio, playback, edits, routes } = useEditor();
  const { paths, stage, ownSpotId, player, segments, countMarks } = playback;
  const [sheet, setSheet] = useState<FormationSheet>(null);
  const [drawingSpotId, setDrawingSpotId] = useState<number | null>(null);
  const pictures = editorPicturesOf(playback.steps, stepId);
  const picture = pictures?.current.picture ?? null;
  const formation = picture === null ? NO_FORMATION : pictureFormationOf(paths, picture);
  const spotIds = spotsByNumberOf(studio.spots);
  const placedIds = spotIds.filter((spotId) => formation.has(spotId));
  const selection = useFormationSelection(placedIds);
  const walk = picture === null ? null : walkWindowOf(paths, picture);
  const walkWindow = walk ?? (picture === null ? null : defaultWalkWindowOf(picture, countMarks));
  const walkable =
    picture === null || walkWindow === null ? NO_TRACKS : walkInto(paths, picture, walkWindow);
  usePictureLine(player, picture, pictures === null ? null : pictureLineRoomOf(pictures));

  if (pictures === null || picture === null) {
    return null;
  }

  const stored = studio.choreography?.tracks ?? [];
  const music = { segments, stage };
  const fact = pictureNameOf(pictures.current.number);
  const placedScopeIds = selection.selected.length > 0 ? selection.selected : placedIds;
  const enterWay = (next: number | null, open: (stepId: number | null) => void): void => {
    const target = pictures.all.find((entry) => entry.picture.stepId === next)?.picture;
    const room = target?.walkRoom ?? null;
    if (target === undefined || room === null || placedIds.length === 0) {
      return;
    }
    const window = walkWindowOf(paths, target) ?? defaultWalkWindowOf(target, countMarks);
    player.pause();
    player.seek(window?.start ?? room.start);
    open(next);
  };
  const enterWalk = (range: TimelineRange, open: () => void): void => {
    player.pause();
    player.seek(range.start);
    open();
  };
  const commit = (tracks: SpotTracks, text: string): void => {
    if (tracks.size === 0) {
      return;
    }
    edits.change(
      { kind: 'tracks', tracks: anchoredTracksOf(stored, pictures.steps, music, tracks) },
      text,
      fact,
    );
  };

  return {
    pictures,
    stills: formationStillsOf(pictures, paths, studio.spots, ownSpotId, stage),
    formation,
    wayStart: wayStartFormationOf(paths, picture),
    walk,
    walkWindow,
    spotIds,
    placedIds,
    scopeIds: selection.selected.length > 0 ? selection.selected : spotIds,
    placedScopeIds,
    scopeText: scopeTextOf(selection.selected.length, spotIds.length),
    scopeFacing: commonFacingOf(paths, placedScopeIds, picture.at),
    firstNames: firstNamesOf(studio.spots),
    selection,
    sheet,
    drawingSpotId,
    markDrawing: setDrawingSpotId,
    openSheet: (next) => {
      player.pause();
      setSheet(next);
    },
    closeSheet: () => {
      setSheet(null);
    },
    place: (moves, text) => {
      if (moves.size === 0) {
        return;
      }
      const tracks = pictureTracksOf(stored, paths, picture, pictures.steps, moves, music);
      edits.change({ kind: 'tracks', tracks }, text, fact);
    },
    commit,
    show: (next) => {
      const target = pictures.all.find((entry) => entry.picture.stepId === next);
      if (target === undefined) {
        return;
      }
      player.seek(target.picture.at);
      routes.showPicture(next);
    },
    showAtLine: () => {
      const target = pictureAtLineOf(pictures, player.position()).picture;
      if (target.stepId !== picture.stepId) {
        routes.showPicture(target.stepId);
      }
    },
    showWay: (next) => {
      enterWay(next, routes.showWay);
    },
    openWay:
      picture.walkRoom === null || placedIds.length === 0
        ? null
        : () => {
            enterWay(picture.stepId, routes.openWay);
          },
    walkIn:
      walkWindow === null || walkable.size === 0
        ? null
        : () => {
            commit(walkable, walkedInTextOf(walkable.size));
            enterWalk(walkWindow, () => {
              routes.openWalk(picture.stepId);
            });
          },
    openWalk:
      walk === null
        ? null
        : () => {
            enterWalk(walk, () => {
              routes.openWalk(picture.stepId);
            });
          },
    showWalk: (next) => {
      const target = pictures.all.find((entry) => entry.picture.stepId === next)?.picture;
      const range = target === undefined ? null : walkWindowOf(paths, target);
      if (range !== null) {
        enterWalk(range, () => {
          routes.showWalk(next);
        });
      }
    },
    leave: onLeave,
  };
};
