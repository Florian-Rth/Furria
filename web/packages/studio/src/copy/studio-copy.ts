import type { UploadFailure } from '@furria/api-client/upload-failure';
import { formatReadoutMetres } from '@furria/studio/drag-readout';
import type { CutEdge } from '@furria/studio/studio-cuts';

export const STUDIO_SONG_ACCEPT =
  'audio/mpeg,audio/wav,audio/x-wav,audio/aiff,audio/x-aiff,audio/flac,audio/mp4,audio/x-m4a,.mp3,.wav,.aif,.aiff,.flac,.m4a';

export const stagePlaceTextOf = (rightMetres: number, backMetres: number): string =>
  `${formatReadoutMetres(rightMetres)} ${rightMetres < 0 ? 'links' : 'rechts'} · ${formatReadoutMetres(backMetres)} hinten`;

export const STUDIO_VIDEO_ACCEPT = 'video/*';

export const songNameOf = (fileName: string): string => fileName.replace(/\.[a-z0-9]+$/i, '');

export interface NamedSong {
  name: string | null;
  fileName: string;
}

export const songTitleOf = (song: NamedSong): string => song.name ?? songNameOf(song.fileName);

export const STUDIO_CUT_START = 'Anfang';
export const STUDIO_CUT_END = 'Ende';

const CENTS_PER_SECOND = 100;

export const cutClockOf = (seconds: number): string => {
  const cents = Math.round(Math.max(0, seconds) * CENTS_PER_SECOND);
  const minutes = Math.floor(cents / (CENTS_PER_SECOND * 60));
  const rest = cents % (CENTS_PER_SECOND * 60);
  const whole = String(Math.floor(rest / CENTS_PER_SECOND)).padStart(2, '0');
  const fraction = String(rest % CENTS_PER_SECOND).padStart(2, '0');

  return `${minutes}:${whole},${fraction}`;
};

const cutAmountOf = (delta: number): string => String(Math.abs(delta)).replace('.', ',');

export const cutNudgeTextOf = (delta: number): string =>
  `${delta > 0 ? '+' : '−'}${cutAmountOf(delta)}`;

export const cutNudgeLabelOf = (edge: CutEdge, delta: number): string =>
  `${edge === 'start' ? STUDIO_CUT_START : STUDIO_CUT_END} ${cutAmountOf(delta)} s ${delta > 0 ? 'später' : 'früher'}`;

export const spotTitleOf = (number: number, name: string | null): string =>
  name === null ? `Platz ${number}` : `Platz ${number} · ${name}`;

export const dotLabelOf = (number: number, name: string | null): string =>
  `${spotTitleOf(number, name)}: wählen und ziehen`;

export type UploadKind = 'song' | 'video';

const UPLOAD_FAILURES: Record<Exclude<UploadFailure, 'notAccepted'>, string> = {
  tooLarge: 'zu groß',
  notAllowed: 'nicht erlaubt',
  gone: 'Auftritt gibt es nicht mehr',
  ended: 'nicht mehr angenommen',
  interrupted: 'abgebrochen',
};

const NOT_ACCEPTED: Record<UploadKind, string> = {
  song: 'keine Musikdatei',
  video: 'keine Videodatei',
};

const failureTextOf = (failure: UploadFailure, kind: UploadKind): string =>
  failure === 'notAccepted' ? NOT_ACCEPTED[kind] : UPLOAD_FAILURES[failure];

export const uploadMetaOf = (
  share: number,
  failure: UploadFailure | null,
  kind: UploadKind,
): string => (failure === null ? `${Math.round(share * 100)} %` : failureTextOf(failure, kind));

export const STUDIO_CHANGED_ELSEWHERE =
  'Das wurde inzwischen woanders geändert. Deine Änderung ist nicht gespeichert.';
export const STUDIO_RELOAD = 'Neu laden';
