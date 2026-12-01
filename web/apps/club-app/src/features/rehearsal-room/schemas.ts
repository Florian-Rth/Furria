import { z } from 'zod';

export const FoundSongSchema = z.object({
  songId: z.int(),
  startSeconds: z.number(),
  endSeconds: z.number(),
});
export type FoundSong = z.infer<typeof FoundSongSchema>;

export const SongMatchSchema = z.object({
  developing: z.boolean(),
  songs: z.array(FoundSongSchema),
});
export type SongMatch = z.infer<typeof SongMatchSchema>;

export const ReplacedSongSchema = z.object({ songId: z.int() });
export type ReplacedSong = z.infer<typeof ReplacedSongSchema>;

export const StepRemovalSchema = z.object({ removalId: z.int() });
export type StepRemoval = z.infer<typeof StepRemovalSchema>;

export const VideoRemovalSchema = z.object({ removalId: z.int() });
export type VideoRemoval = z.infer<typeof VideoRemovalSchema>;
