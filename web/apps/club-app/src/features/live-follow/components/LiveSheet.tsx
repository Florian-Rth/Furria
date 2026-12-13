import { KkSheet } from '@furria/ui/KkSheet';
import type { FC } from 'react';
import { useLiveSheet } from '../hooks/use-live-sheet';
import { LIVE_SHEET_CLOSE_LABEL, LIVE_SHEET_ID } from '../live-follow-copy';
import { LiveFollowBody } from './LiveFollowBody';

export const LiveSheet: FC = () => {
  const sheet = useLiveSheet();

  if (sheet === null) {
    return null;
  }

  return (
    <KkSheet id={LIVE_SHEET_ID} title={sheet.title} closeLabel={LIVE_SHEET_CLOSE_LABEL} steady>
      <KkSheet.Body>
        <LiveFollowBody follow={sheet.follow} />
      </KkSheet.Body>
      <KkSheet.Actions secondary={sheet.direction} />
    </KkSheet>
  );
};
