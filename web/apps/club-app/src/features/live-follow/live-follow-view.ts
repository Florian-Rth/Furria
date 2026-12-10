import { isRunning } from '@/features/live-direction/live-direction-view';
import type { LiveEvening, LiveLineState } from '@/features/live-direction/schemas';
import { isNotFoundError } from '@/lib/query-error';
import { OWN_STATUS, toAheadStatus, toPlaceStatus } from './live-follow-copy';
import type { MemberLiveEvening, MemberLiveLine } from './schemas';

export type FollowRead =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'failed' }
  | { kind: 'shown'; evening: MemberLiveEvening };

export const followReadOf = (
  evening: MemberLiveEvening | undefined,
  error: Error | null,
): FollowRead => {
  if (evening !== undefined) {
    return { kind: 'shown', evening };
  }
  if (isNotFoundError(error)) {
    return { kind: 'missing' };
  }

  return error === null ? { kind: 'loading' } : { kind: 'failed' };
};

export interface OwnActView {
  key: string;
  title: string;
  status: string;
  called: boolean;
}

const notDoneBefore = (lines: readonly MemberLiveLine[], index: number): number =>
  lines.slice(0, index).filter((line) => line.state !== 'done').length;

const statusOf = (
  evening: LiveEvening | null,
  lines: readonly MemberLiveLine[],
  index: number,
  state: LiveLineState,
): string => {
  if (state === 'done') {
    return OWN_STATUS.done;
  }
  if (state === 'onStage') {
    return OWN_STATUS.onStage;
  }
  if (isRunning(evening)) {
    return state === 'next' ? OWN_STATUS.call : toAheadStatus(notDoneBefore(lines, index));
  }

  return evening === null ? toPlaceStatus(index + 1) : OWN_STATUS.notPlayed;
};

export const ownActsOf = ({ evening, lines }: MemberLiveEvening): OwnActView[] =>
  lines.flatMap((line, index) =>
    line.own
      ? [
          {
            key: String(line.actId),
            title: line.name,
            status: statusOf(evening, lines, index, line.state),
            called: isRunning(evening) && (line.state === 'next' || line.state === 'onStage'),
          },
        ]
      : [],
  );
