import type { CentreTarget } from '@furria/studio/centre-targets';
import type { MusicSegment } from '@furria/studio/music-timeline';
import { musicSegmentsOf, segmentKeyOf } from '@furria/studio/music-timeline';
import { croppedStepsOf } from '@furria/studio/song-crop';
import { songNameOf } from '@furria/studio/studio-copy';
import type { Studio, StudioSong, StudioVideo } from '@furria/studio/studio-schemas';
import { TIMELINE_LANE } from '@furria/studio/studio-timeline-layers';
import type { TimelineBlock, TimelineRegion } from '@furria/studio/Timeline';
import { songMetaTextOf, VIDEO_TITLE } from './edit-copy';

export interface ChainSong {
  song: StudioSong;
  segment: MusicSegment;
  number: number;
  name: string;
  meta: string;
}

const SONG_TARGET_PREFIX = 'song:';

const songStepCountOf = (studio: Studio, segment: MusicSegment): number =>
  croppedStepsOf(segment, studio.steps).filter((step) => step.startSeconds !== null).length;

export const chainSongsOf = (studio: Studio): ChainSong[] =>
  musicSegmentsOf(studio).flatMap((segment, index) => {
    const song = studio.songs.find((candidate) => candidate.songId === segment.songId);

    return song === undefined
      ? []
      : [
          {
            song,
            segment,
            number: index + 1,
            name: songNameOf(song.fileName),
            meta: songMetaTextOf(
              segment.timelineEnd - segment.timelineStart,
              songStepCountOf(studio, segment),
            ),
          },
        ];
  });

export const chainSongAt = (chain: readonly ChainSong[], seconds: number): ChainSong | null =>
  chain.find(
    (chainSong, index) =>
      seconds >= chainSong.segment.timelineStart &&
      (seconds < chainSong.segment.timelineEnd ||
        (index === chain.length - 1 && seconds <= chainSong.segment.timelineEnd)),
  ) ?? null;

export const songRegionsOf = (
  songs: readonly ChainSong[],
  selectedSongId: number | null,
): TimelineRegion[] =>
  songs.map((chainSong) => ({
    key: segmentKeyOf(chainSong.segment),
    range: { start: chainSong.segment.timelineStart, end: chainSong.segment.timelineEnd },
    number: chainSong.number,
    name: chainSong.name,
    meta: chainSong.meta,
    selected: chainSong.song.songId === selectedSongId,
  }));

export const songTargetsOf = (songs: readonly ChainSong[]): CentreTarget[] =>
  songs.map((chainSong) => ({
    key: `${SONG_TARGET_PREFIX}${chainSong.song.songId}`,
    seconds: chainSong.segment.timelineStart,
    until: chainSong.segment.timelineEnd,
    lane: TIMELINE_LANE.wave,
    movable: false,
    tappable: true,
    snaps: false,
  }));

export const songIdOfTarget = (key: string): number | null => {
  if (!key.startsWith(SONG_TARGET_PREFIX)) {
    return null;
  }

  const songId = Number(key.slice(SONG_TARGET_PREFIX.length));

  return Number.isInteger(songId) ? songId : null;
};

const isPlaced = (
  video: StudioVideo,
): video is StudioVideo & { startSeconds: number; durationSeconds: number } =>
  video.placement === 'onTimeline' && video.startSeconds !== null && video.durationSeconds !== null;

const VIDEO_DATE = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Europe/Berlin',
});

export const videoBlocksOf = (
  videos: readonly StudioVideo[],
  seek: (seconds: number) => void,
): TimelineBlock[] =>
  videos.filter(isPlaced).map((video) => {
    const title = video.name ?? VIDEO_TITLE;

    return {
      key: String(video.videoId),
      range: { start: video.startSeconds, end: video.startSeconds + video.durationSeconds },
      lead: null,
      title,
      meta: VIDEO_DATE.format(new Date(video.filmedAt)),
      selected: false,
      current: false,
      label: title,
      onPress: () => {
        seek(video.startSeconds);
      },
    };
  });
