import { KkDensePanelSkeleton } from '@furria/ui/KkDensePanelSkeleton';
import { KkEmptyState } from '@furria/ui/KkEmptyState';
import { KkPanelStack } from '@furria/ui/KkPanelStack';
import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import type { FC } from 'react';
import type { LiveAddControl } from '../hooks/use-live-add';
import {
  ADD_NONE_TEXT,
  ADD_NONE_TITLE,
  ADD_NOT_LIVE_TEXT,
  ADD_NOT_LIVE_TITLE,
  EVENING_FAILED_MESSAGE,
  EVENING_MISSING_MESSAGE,
  EVENING_MISSING_TEXT,
  RETRY_LABEL,
} from '../live-direction-copy';
import { LiveDirectionAddSection } from './LiveDirectionAddSection';

interface LiveDirectionAddBodyProps {
  control: LiveAddControl;
}

export const LiveDirectionAddBody: FC<LiveDirectionAddBodyProps> = ({ control }) => {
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
    case 'notLive':
      return (
        <KkEmptyState icon="live" title={ADD_NOT_LIVE_TITLE} description={ADD_NOT_LIVE_TEXT} />
      );
    case 'empty':
      return <KkEmptyState icon="list" title={ADD_NONE_TITLE} description={ADD_NONE_TEXT} />;
    case 'shown': {
      const sections = read.sections.map((section) => (
        <LiveDirectionAddSection
          key={section.key}
          section={section}
          disabled={control.busy}
          onAdd={control.add}
        />
      ));

      return <KkPanelStack density="dense">{sections}</KkPanelStack>;
    }
  }
};
