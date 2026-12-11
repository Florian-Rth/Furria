import { KkDensePanelSkeleton } from '@furria/ui/KkDensePanelSkeleton';
import { KkEmptyState } from '@furria/ui/KkEmptyState';
import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import type { FC } from 'react';
import type { LiveFollow } from '../hooks/use-live-follow';
import {
  FOLLOW_FAILED_MESSAGE,
  FOLLOW_MISSING_MESSAGE,
  FOLLOW_MISSING_TEXT,
  RETRY_LABEL,
} from '../live-follow-copy';
import { LiveFollowView } from './LiveFollowView';

interface LiveFollowBodyProps {
  follow: LiveFollow;
}

export const LiveFollowBody: FC<LiveFollowBodyProps> = ({ follow }) => {
  const { read } = follow;

  switch (read.kind) {
    case 'loading':
      return <KkDensePanelSkeleton />;
    case 'missing':
      return (
        <KkEmptyState
          icon="live"
          title={FOLLOW_MISSING_MESSAGE}
          description={FOLLOW_MISSING_TEXT}
        />
      );
    case 'failed':
      return (
        <KkRetryAlert
          message={FOLLOW_FAILED_MESSAGE}
          retrying={follow.isRetrying}
          onRetry={follow.retry}
          retryLabel={RETRY_LABEL}
        />
      );
    case 'shown':
      return <LiveFollowView evening={read.evening} />;
  }
};
