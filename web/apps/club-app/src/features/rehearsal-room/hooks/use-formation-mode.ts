import type { StagePoint, TimedKeyframe } from '@furria/studio/choreography-motion';
import type { PictureMoves } from '@furria/studio/step-pictures';
import {
  anchoredTracksOf,
  pictureFormationOf,
  pictureTracksOf,
  wayStartFormationOf,
} from '@furria/studio/step-pictures';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import { pictureNameOf, scopeTextOf } from '../edit-copy';
import type { CommonFacing, EditorPictures, FormationStill } from '../formation-view';
import {
  commonFacingOf,
  editorPicturesOf,
  firstNamesOf,
  formationStillsOf,
  spotsByNumberOf,
} from '../formation-view';
import type { FormationSelection } from './use-formation-selection';
import { useFormationSelection } from './use-formation-selection';
import { usePictureLine } from './use-picture-line';

export type FormationSheet = 'shapes' | 'copy' | 'menu' | 'facing' | 'holders' | null;

export type SpotTracks = ReadonlyMap<number, readonly TimedKeyframe[]>;

export interface FormationMode {
  pictures: EditorPictures;
  stills: readonly FormationStill[];
  formation: ReadonlyMap<number, StagePoint>;
  wayStart: ReadonlyMap<number, StagePoint>;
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
  showWay: (stepId: number) => void;
  openWay: (() => void) | null;
  leave: () => void;
}

const NO_FORMATION: ReadonlyMap<number, StagePoint> = new Map();

export const useFormationMode = (
  stepId: number | null,
  onLeave: () => void,
): FormationMode | null => {
  const { studio, playback, edits, routes } = useEditor();
  const { paths, stage, ownSpotId, player, segments } = playback;
  const [sheet, setSheet] = useState<FormationSheet>(null);
  const [drawingSpotId, setDrawingSpotId] = useState<number | null>(null);
  const pictures = editorPicturesOf(playback.steps, stepId);
  const picture = pictures?.current.picture ?? null;
  const formation = picture === null ? NO_FORMATION : pictureFormationOf(paths, picture);
  const spotIds = spotsByNumberOf(studio.spots);
  const placedIds = spotIds.filter((spotId) => formation.has(spotId));
  const selection = useFormationSelection(placedIds);
  usePictureLine(player, picture);

  if (pictures === null || picture === null) {
    return null;
  }

  const stored = studio.choreography?.tracks ?? [];
  const music = { segments, stage };
  const fact = pictureNameOf(pictures.current.number);
  const wayStepId = picture.stepId;
  const wayFrom = picture.wayStart;
  const placedScopeIds = selection.selected.length > 0 ? selection.selected : placedIds;
  const showWay = (next: number): void => {
    const from = pictures.all.find((entry) => entry.picture.stepId === next)?.picture.wayStart;
    if (from === undefined || from === null || placedIds.length === 0) {
      return;
    }
    player.pause();
    player.seek(from);
    routes.openWay(next);
  };

  return {
    pictures,
    stills: formationStillsOf(pictures, paths, studio.spots, ownSpotId, stage),
    formation,
    wayStart: wayStartFormationOf(paths, picture),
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
    commit: (tracks, text) => {
      if (tracks.size === 0) {
        return;
      }
      edits.change(
        { kind: 'tracks', tracks: anchoredTracksOf(stored, pictures.steps, music, tracks) },
        text,
        fact,
      );
    },
    show: (next) => {
      const target = pictures.all.find((entry) => entry.picture.stepId === next);
      if (target === undefined) {
        return;
      }
      player.seek(target.picture.wayStart ?? target.picture.at);
      routes.showPicture(next);
    },
    showWay,
    openWay:
      wayStepId === null || wayFrom === null || placedIds.length === 0
        ? null
        : () => {
            showWay(wayStepId);
          },
    leave: onLeave,
  };
};
