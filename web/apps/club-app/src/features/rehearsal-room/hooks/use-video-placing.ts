import { apiStatusOf } from '@furria/api-client';
import type { StudioVideo, VideoAlignment } from '@furria/studio/studio-schemas';
import { musicKeyOf, needsAlignment } from '@furria/studio/studio-videos';
import { useEffect, useEffectEvent, useRef } from 'react';
import {
  VIDEO_NOT_FOUND,
  VIDEO_NOT_FOUND_FACT,
  VIDEO_UNSURE,
  videoPlacedTextOf,
  videoStepsTextOf,
} from '../edit-copy';
import { coveredStepNumbersOf, draftedVideoOf, lineStepsOf } from '../edit-view';
import type { EditorScreen } from './use-editor-screen';

const ID_SEPARATOR = ',';
const UNPROCESSABLE_STATUS = 422;

export const useVideoPlacing = (screen: EditorScreen): void => {
  const { full, uploads, videoWrites, undo, routes, practice } = screen;
  const tried = useRef(new Set<string>());
  const music = musicKeyOf(full);
  const waiting = full.videos
    .filter(needsAlignment)
    .map((video) => video.videoId)
    .join(ID_SEPARATOR);

  const offerCheck = (
    videoId: number,
    startSeconds: number | null,
    text: string,
    fact: string | null,
  ): void => {
    undo.offer({
      text,
      fact,
      action: 'check',
      run: async () => {
        if (startSeconds !== null) {
          practice.seekTo(Math.max(0, startSeconds));
        }
        routes.openCheck(videoId);
      },
    });
  };
  const placedTextOf = (video: StudioVideo, startSeconds: number): string =>
    videoPlacedTextOf(
      videoStepsTextOf(
        coveredStepNumbersOf(
          draftedVideoOf(video, { videoId: video.videoId, startSeconds }),
          lineStepsOf(full.steps),
        ),
      ),
      startSeconds,
    );

  const align = useEffectEvent((videoId: number): void => {
    const video = full.videos.find((candidate) => candidate.videoId === videoId);
    const announced = uploads.addedIds.includes(videoId);
    void videoWrites.align.mutateAsync(videoId).then(
      ({ startSeconds, needsCheck }: VideoAlignment) => {
        if (announced && video !== undefined) {
          offerCheck(
            videoId,
            startSeconds,
            placedTextOf(video, startSeconds),
            needsCheck ? VIDEO_UNSURE : null,
          );
        }
      },
      (error: Error) => {
        if (announced && apiStatusOf(error) === UNPROCESSABLE_STATUS) {
          offerCheck(videoId, null, VIDEO_NOT_FOUND, VIDEO_NOT_FOUND_FACT);
        }
      },
    );
  });

  useEffect(() => {
    for (const id of waiting === '' ? [] : waiting.split(ID_SEPARATOR).map(Number)) {
      const attempt = `${id}@${music}`;
      if (!tried.current.has(attempt)) {
        tried.current.add(attempt);
        align(id);
      }
    }
  }, [waiting, music]);
};
