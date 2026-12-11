import { KkDensePanelSkeleton } from '@furria/ui/KkDensePanelSkeleton';
import { KkEmptyState } from '@furria/ui/KkEmptyState';
import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import type { FC } from 'react';
import type { LiveMonitorsControl } from '../hooks/use-live-monitors';
import {
  EVENING_FAILED_MESSAGE,
  EVENING_MISSING_MESSAGE,
  EVENING_MISSING_TEXT,
  RETRY_LABEL,
} from '../live-direction-copy';
import { LiveDirectionMonitorsShown } from './LiveDirectionMonitorsShown';

interface LiveDirectionMonitorsBodyProps {
  control: LiveMonitorsControl;
}

export const LiveDirectionMonitorsBody: FC<LiveDirectionMonitorsBodyProps> = ({ control }) => {
  const { read } = control;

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
    case 'shown':
      return <LiveDirectionMonitorsShown control={control} />;
  }
};
