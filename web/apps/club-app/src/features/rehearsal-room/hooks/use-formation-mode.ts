import type { StagePoint } from '@furria/studio/choreography-motion';
import type { PictureMoves } from '@furria/studio/step-pictures';
import {
  pictureFormationOf,
  pictureTracksOf,
  wayStartFormationOf,
} from '@furria/studio/step-pictures';
import { useState } from 'react';
import { useEditor } from '../edit-context';
import { pictureNameOf, scopeTextOf } from '../edit-copy';
import type { EditorPictures, FormationStill } from '../formation-view';
import { editorPicturesOf, formationStillsOf, spotsByNumberOf } from '../formation-view';
import type { FormationSelection } from './use-formation-selection';
import { useFormationSelection } from './use-formation-selection';
import { usePictureLine } from './use-picture-line';

export type FormationSheet = 'shapes' | 'copy' | null;

export interface FormationMode {
  pictures: EditorPictures;
  stills: readonly FormationStill[];
  formation: ReadonlyMap<number, StagePoint>;
  wayStart: ReadonlyMap<number, StagePoint>;
  spotIds: readonly number[];
  placedIds: readonly number[];
  scopeIds: readonly number[];
  scopeText: string;
  selection: FormationSelection;
  sheet: FormationSheet;
  openSheet: (sheet: Exclude<FormationSheet, null>) => void;
  closeSheet: () => void;
  place: (moves: PictureMoves, text: string) => void;
  show: (stepId: number | null) => void;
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

  return {
    pictures,
    stills: formationStillsOf(pictures, paths, studio.spots, ownSpotId, stage),
    formation,
    wayStart: wayStartFormationOf(paths, picture),
    spotIds,
    placedIds,
    scopeIds: selection.selected.length > 0 ? selection.selected : spotIds,
    scopeText: scopeTextOf(selection.selected.length, spotIds.length),
    selection,
    sheet,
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
      const tracks = pictureTracksOf(
        studio.choreography?.tracks ?? [],
        paths,
        picture,
        pictures.steps,
        moves,
        { segments, stage },
      );
      edits.change({ kind: 'tracks', tracks }, text, pictureNameOf(pictures.current.number));
    },
    show: (next) => {
      const target = pictures.all.find((entry) => entry.picture.stepId === next);
      if (target === undefined) {
        return;
      }
      player.seek(target.picture.wayStart ?? target.picture.at);
      routes.showPicture(next);
    },
    leave: onLeave,
  };
};
