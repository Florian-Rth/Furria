import type { MediaSchemas } from '@furria/api-client/media-schemas';
import { MediaItemStateSchema } from '@furria/api-client/media-schemas';
import { z } from 'zod';

export const AudioPeaksSchema = z.object({
  peaksPerSecond: z.number().positive(),
  peaks: z.array(z.number()),
});
export type AudioPeaks = z.infer<typeof AudioPeaksSchema>;

export const VideoAlignmentSchema = z.object({
  startSeconds: z.number(),
  confidence: z.number(),
  needsCheck: z.boolean(),
});
export type VideoAlignment = z.infer<typeof VideoAlignmentSchema>;

const PlacementSchema = z.enum(['onTimeline', 'cutAway', 'musicMissing']);
const VideoPlacementSchema = z.enum(['onTimeline', 'cutAway', 'musicMissing', 'unaligned']);

export const StudioMusicSchema = z.object({
  lengthSeconds: z.number(),
});
export type StudioMusic = z.infer<typeof StudioMusicSchema>;

export const MusicAnchorSchema = z.object({
  sourceMediaItemId: z.int(),
  seconds: z.number(),
});
export type MusicAnchor = z.infer<typeof MusicAnchorSchema>;

export const StudioStepSchema = z.object({
  stepId: z.int(),
  name: z.string(),
  startSeconds: z.number().nullable(),
  endSeconds: z.number().nullable(),
  startAnchor: MusicAnchorSchema.nullable(),
  endAnchor: MusicAnchorSchema.nullable(),
  placement: PlacementSchema,
  endPlacement: PlacementSchema,
  startNeedsCheck: z.boolean(),
  endNeedsCheck: z.boolean(),
});
export type StudioStep = z.infer<typeof StudioStepSchema>;

export const StudioPartSchema = z.object({
  partId: z.int(),
  name: z.string(),
  firstStepId: z.int(),
  lastStepId: z.int(),
  stepIds: z.array(z.int()),
  adrift: z.boolean(),
});
export type StudioPart = z.infer<typeof StudioPartSchema>;

const StagePointSchema = z.object({ rightMetres: z.number(), backMetres: z.number() });

export const KeyframeSchema = z.object({
  sourceMediaItemId: z.int(),
  seconds: z.number(),
  position: StagePointSchema,
  bend: StagePointSchema.nullable(),
  easing: z.enum(['linear', 'easeIn', 'easeOut', 'easeInOut', 'jump']),
  facingDegrees: z.number().nullable(),
});
export type Keyframe = z.infer<typeof KeyframeSchema>;

export const ChoreographySchema = z.object({
  version: z.int(),
  tracks: z.array(z.object({ spotId: z.int(), keyframes: z.array(KeyframeSchema) })),
});
export type Choreography = z.infer<typeof ChoreographySchema>;

export const StudioStageSchema = z.object({
  widthMetres: z.number(),
  depthMetres: z.number(),
  artworkSvg: z.string().nullable(),
});
export type StudioStage = z.infer<typeof StudioStageSchema>;

type MediaUrlSchema = MediaSchemas['MediaUrlSchema'];

export type StudioMediaSchemas = Pick<MediaSchemas, 'MediaUrlSchema' | 'PictureSchema'>;

type AudioUrlsSchema = z.ZodObject<{
  normalised: MediaUrlSchema;
  preview: MediaUrlSchema;
  peaks: MediaUrlSchema;
}>;

type StudioSongSchema = z.ZodObject<{
  songId: z.ZodInt;
  mediaItemId: z.ZodInt;
  position: z.ZodInt;
  startSeconds: z.ZodNumber;
  endSeconds: z.ZodNumber;
  firstBeatSeconds: z.ZodNullable<z.ZodNumber>;
  tempoBpm: z.ZodNullable<z.ZodNumber>;
  analysedFirstBeatSeconds: z.ZodNullable<z.ZodNumber>;
  analysedTempoBpm: z.ZodNullable<z.ZodNumber>;
  state: typeof MediaItemStateSchema;
  durationSeconds: z.ZodNullable<z.ZodNumber>;
  fileName: z.ZodString;
  name: z.ZodNullable<z.ZodString>;
  urls: AudioUrlsSchema;
}>;

type StudioPersonSchema = z.ZodObject<{
  personId: z.ZodInt;
  firstName: z.ZodString;
  lastName: z.ZodString;
  portrait: z.ZodNullable<MediaSchemas['PictureSchema']>;
}>;

type StudioSpotSchema = z.ZodObject<{
  spotId: z.ZodInt;
  number: z.ZodInt;
  person: z.ZodNullable<StudioPersonSchema>;
}>;

type StudioVideoSchema = z.ZodObject<{
  videoId: z.ZodInt;
  mediaItemId: z.ZodInt;
  name: z.ZodNullable<z.ZodString>;
  state: typeof MediaItemStateSchema;
  durationSeconds: z.ZodNullable<z.ZodNumber>;
  startSeconds: z.ZodNullable<z.ZodNumber>;
  placement: typeof VideoPlacementSchema;
  filmedAt: z.ZodISODateTime;
  preferredAt: z.ZodNullable<z.ZodISODateTime>;
  needsCheck: z.ZodBoolean;
  urls: z.ZodObject<{
    video: MediaUrlSchema;
    compact: MediaUrlSchema;
    poster: MediaUrlSchema;
    peaks: MediaUrlSchema;
  }>;
}>;

type StudioSchema = z.ZodObject<{
  music: typeof StudioMusicSchema;
  songs: z.ZodArray<StudioSongSchema>;
  steps: z.ZodArray<typeof StudioStepSchema>;
  parts: z.ZodArray<typeof StudioPartSchema>;
  spots: z.ZodArray<StudioSpotSchema>;
  videos: z.ZodArray<StudioVideoSchema>;
  choreography: z.ZodNullable<typeof ChoreographySchema>;
  stage: z.ZodNullable<typeof StudioStageSchema>;
}>;

export interface StudioSchemas {
  StudioPersonSchema: StudioPersonSchema;
  StudioSchema: StudioSchema;
}

export const createStudioSchemas = ({
  MediaUrlSchema,
  PictureSchema,
}: StudioMediaSchemas): StudioSchemas => {
  const AudioUrlsSchema = z.object({
    normalised: MediaUrlSchema,
    preview: MediaUrlSchema,
    peaks: MediaUrlSchema,
  });
  const StudioSongSchema = z.object({
    songId: z.int(),
    mediaItemId: z.int(),
    position: z.int(),
    startSeconds: z.number(),
    endSeconds: z.number(),
    firstBeatSeconds: z.number().nullable(),
    tempoBpm: z.number().nullable(),
    analysedFirstBeatSeconds: z.number().nullable(),
    analysedTempoBpm: z.number().nullable(),
    state: MediaItemStateSchema,
    durationSeconds: z.number().nullable(),
    fileName: z.string(),
    name: z.string().nullable(),
    urls: AudioUrlsSchema,
  });
  const StudioPersonSchema = z.object({
    personId: z.int(),
    firstName: z.string(),
    lastName: z.string(),
    portrait: PictureSchema.nullable(),
  });
  const StudioSpotSchema = z.object({
    spotId: z.int(),
    number: z.int(),
    person: StudioPersonSchema.nullable(),
  });
  const StudioVideoSchema = z.object({
    videoId: z.int(),
    mediaItemId: z.int(),
    name: z.string().nullable(),
    state: MediaItemStateSchema,
    durationSeconds: z.number().nullable(),
    startSeconds: z.number().nullable(),
    placement: VideoPlacementSchema,
    filmedAt: z.iso.datetime({ offset: true }),
    preferredAt: z.iso.datetime({ offset: true }).nullable(),
    needsCheck: z.boolean(),
    urls: z.object({
      video: MediaUrlSchema,
      compact: MediaUrlSchema,
      poster: MediaUrlSchema,
      peaks: MediaUrlSchema,
    }),
  });

  return {
    StudioPersonSchema,
    StudioSchema: z.object({
      music: StudioMusicSchema,
      songs: z.array(StudioSongSchema),
      steps: z.array(StudioStepSchema),
      parts: z.array(StudioPartSchema),
      spots: z.array(StudioSpotSchema),
      videos: z.array(StudioVideoSchema),
      choreography: ChoreographySchema.nullable(),
      stage: StudioStageSchema.nullable(),
    }),
  };
};

export type StudioSong = z.infer<StudioSongSchema>;
export type StudioPerson = z.infer<StudioPersonSchema>;
export type StudioSpot = z.infer<StudioSpotSchema>;
export type StudioVideo = z.infer<StudioVideoSchema>;
export type Studio = z.infer<StudioSchema>;
