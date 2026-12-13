import { KkDensePanelSkeleton } from '@furria/ui/KkDensePanelSkeleton';
import { KkEmptyState } from '@furria/ui/KkEmptyState';
import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import type { FC } from 'react';
import type { LiveDeskControl } from '../hooks/use-live-desk';
import {
  EVENING_FAILED_MESSAGE,
  EVENING_MISSING_MESSAGE,
  EVENING_MISSING_TEXT,
  RETRY_LABEL,
} from '../live-direction-copy';
import { LiveDirectionDesk } from './LiveDirectionDesk';

interface LiveDirectionBodyProps {
  control: LiveDeskControl;
  compact: boolean;
}

export const LiveDirectionBody: FC<LiveDirectionBodyProps> = ({ control, compact }) => {
  const { read, desk, controls } = control;

  switch (read.kind) {
    case 'loading':
      return <KkDensePanelSkeleton />;
    case 'missing':
      return (
        <KkEmptyState
          icon="live"
          title={EVENING_MISSING_MESSAGE}
          description={EVENING_MISSING_TEXT}
        />
      );
    case 'failed':
      return (
        <KkRetryAlert
          message={EVENING_FAILED_MESSAGE}
          retrying={control.isRetrying}
          onRetry={control.retry}
          retryLabel={RETRY_LABEL}
        />
      );
    case 'shown': {
      const column = compact || controls === undefined ? null : controls;

      return desk === undefined ? null : (
        <LiveDirectionDesk event={read.event} desk={desk} controls={column} />
      );
    }
  }
};
