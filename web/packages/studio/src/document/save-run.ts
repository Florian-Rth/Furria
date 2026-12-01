import type { Draft } from 'immer';
import { produce } from 'immer';
import { splitsTheTailOf } from '../models/step-borders';
import type { IdMap } from './id-map';
import { serverIdOf, withLearnedId } from './id-map';
import type { SaveWrite } from './save-plan';
import type { SaveOutcome, ServerWrite } from './save-port';
import { dropStep } from './studio-changes';
import type { StudioDocument } from './studio-document';
import { idsOf, itemOf, stepBetween } from './studio-document';

export const serverWriteOf = (
  write: SaveWrite,
  ids: IdMap,
  choreographyVersion: number | null,
): ServerWrite | null => {
  switch (write.kind) {
    case 'stepRemove':
    case 'stepStart':
    case 'stepEnd':
    case 'stepName': {
      const stepId = serverIdOf(ids, write.stepId);

      return stepId === null ? null : { ...write, stepId };
    }
    case 'tracks':
      return write.tracks.length === 0
        ? null
        : { kind: 'tracks', baseVersion: choreographyVersion, tracks: write.tracks };
    default:
      return write;
  }
};

export const idsLearnedFrom = (write: SaveWrite, outcome: SaveOutcome, ids: IdMap): IdMap => {
  const first = outcome.kind === 'created' ? outcome.ids[0] : undefined;
  if (first === undefined) {
    return ids;
  }

  return write.kind === 'stepAdd' ? withLearnedId(ids, write.stepId, first) : ids;
};

const splitOwnerIdOf = (
  draft: Draft<StudioDocument>,
  write: Extract<SaveWrite, { kind: 'stepAdd' }>,
): number | null => {
  const added = { start: write.startSeconds, end: write.endSeconds };

  return (
    idsOf(draft.steps).find((stepId) => {
      const step = itemOf(draft.steps, stepId);

      return (
        step !== null &&
        step.startSeconds !== null &&
        step.endSeconds !== null &&
        splitsTheTailOf({ start: step.startSeconds, end: step.endSeconds }, added)
      );
    }) ?? null
  );
};

const stepAdded = (
  draft: Draft<StudioDocument>,
  write: Extract<SaveWrite, { kind: 'stepAdd' }>,
): void => {
  const ownerId = splitOwnerIdOf(draft, write);
  const owner = ownerId === null ? null : itemOf(draft.steps, ownerId);
  const carriedEndNeedsCheck = owner?.endNeedsCheck ?? false;
  if (owner !== null) {
    owner.endSeconds = write.startSeconds;
    owner.endNeedsCheck = false;
  }
  draft.steps[write.stepId] = stepBetween(
    write.startSeconds,
    write.endSeconds,
    carriedEndNeedsCheck,
  );
};

const recorded = (draft: Draft<StudioDocument>, target: StudioDocument, write: SaveWrite): void => {
  switch (write.kind) {
    case 'songOrder':
      draft.songOrder = [...target.songOrder];
      return;
    case 'songSettings': {
      draft.songs[write.songId] = { ...write.settings };
      return;
    }
    case 'stepRemove':
      dropStep(draft, write.stepId);
      return;
    case 'stepStart': {
      const step = itemOf(draft.steps, write.stepId);
      if (step !== null) {
        step.startSeconds = write.atSeconds;
        step.startNeedsCheck = false;
      }
      return;
    }
    case 'stepEnd': {
      const step = itemOf(draft.steps, write.stepId);
      if (step !== null) {
        step.endSeconds = write.atSeconds;
        step.endNeedsCheck = false;
      }
      return;
    }
    case 'stepAdd':
      stepAdded(draft, write);
      return;
    case 'stepName': {
      const step = itemOf(draft.steps, write.stepId);
      if (step !== null) {
        step.name = write.name;
      }
      return;
    }
    case 'videoName': {
      const video = itemOf(draft.videos, write.videoId);
      if (video !== null) {
        video.name = write.name;
      }
      return;
    }
    case 'videoStart': {
      const video = itemOf(draft.videos, write.videoId);
      if (video !== null) {
        video.startSeconds = write.startSeconds;
        video.needsCheck = false;
      }
      return;
    }
    case 'tracks': {
      for (const track of write.tracks) {
        draft.tracks[track.spotId] = [...track.keyframes];
      }
      return;
    }
  }
};

export const savedAfter = (
  saved: StudioDocument,
  target: StudioDocument,
  write: SaveWrite,
): StudioDocument =>
  produce(saved, (draft) => {
    recorded(draft, target, write);
  });
