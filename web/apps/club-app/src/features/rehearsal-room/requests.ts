import type { SpotHolders } from '@furria/studio/studio-spots';
import { apiFetch } from '@/lib/api/api-fetch';
import { NoContentSchema } from '@/lib/api/schemas';
import type { ReplacedSong, SongMatch, StepRemoval, VideoRemoval } from './schemas';
import {
  ReplacedSongSchema,
  SongMatchSchema,
  StepRemovalSchema,
  VideoRemovalSchema,
} from './schemas';

export interface SongReplacing {
  songId: number;
  mediaItemId: number;
  withSongIds: readonly number[];
}

const replacementPathOf = (actId: number, songId: number): string =>
  `/api/acts/${actId}/songs/${songId}/replacement`;

export const requestSpotHolders = (
  actId: number,
  holderIds: SpotHolders,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/acts/${actId}/spots`, {
    method: 'PUT',
    body: { holderIds: [...holderIds] },
    schema: NoContentSchema,
    accessToken,
  });

export const requestPracticePosition = (
  actId: number,
  stepId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`/api/acts/${actId}/practice-position`, {
    method: 'PUT',
    body: { stepId },
    schema: NoContentSchema,
    accessToken,
  });

export const requestSongMatch = (
  actId: number,
  songId: number,
  mediaItemId: number,
  accessToken: string,
): Promise<SongMatch> =>
  apiFetch(`${replacementPathOf(actId, songId)}?mediaItemId=${mediaItemId}`, {
    schema: SongMatchSchema,
    accessToken,
  });

export const requestSongReplacement = (
  actId: number,
  { songId, mediaItemId, withSongIds }: SongReplacing,
  accessToken: string,
): Promise<ReplacedSong> =>
  apiFetch(replacementPathOf(actId, songId), {
    method: 'POST',
    body: { mediaItemId, withSongIds: [...withSongIds] },
    schema: ReplacedSongSchema,
    accessToken,
  });

export const requestReplacementUndo = (
  actId: number,
  songId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(replacementPathOf(actId, songId), {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });

const stepRemovalsPathOf = (actId: number): string => `/api/acts/${actId}/step-removals`;

export const requestStepRemoval = (
  actId: number,
  stepIds: readonly number[],
  accessToken: string,
): Promise<StepRemoval> =>
  apiFetch(stepRemovalsPathOf(actId), {
    method: 'POST',
    body: { stepIds: [...stepIds] },
    schema: StepRemovalSchema,
    accessToken,
  });

export const requestStepRemovalUndo = (
  actId: number,
  removalId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${stepRemovalsPathOf(actId)}/${removalId}`, {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });

const videoRemovalsPathOf = (actId: number): string => `/api/acts/${actId}/video-removals`;

export const requestVideoTakeOut = (
  actId: number,
  videoId: number,
  accessToken: string,
): Promise<VideoRemoval> =>
  apiFetch(videoRemovalsPathOf(actId), {
    method: 'POST',
    body: { videoId },
    schema: VideoRemovalSchema,
    accessToken,
  });

export const requestVideoTakeOutUndo = (
  actId: number,
  removalId: number,
  accessToken: string,
): Promise<void> =>
  apiFetch(`${videoRemovalsPathOf(actId)}/${removalId}`, {
    method: 'DELETE',
    schema: NoContentSchema,
    accessToken,
  });
