import { KkDensePanelSkeleton } from '@furria/ui/KkDensePanelSkeleton';
import { KkEmptyState } from '@furria/ui/KkEmptyState';
import { KkPanelStack } from '@furria/ui/KkPanelStack';
import { KkRetryAlert } from '@furria/ui/KkRetryAlert';
import type { FC } from 'react';
import { useLiveDirectionList } from '../hooks/use-live-direction-list';
import {
  LIST_FAILED_MESSAGE,
  NO_EVENTS_TEXT,
  NO_EVENTS_TITLE,
  RETRY_LABEL,
} from '../live-direction-copy';
import { LiveDirectionListSection } from './LiveDirectionListSection';

export const LiveDirectionListBody: FC = () => {
  const { read, isRetrying, retry } = useLiveDirectionList();

  switch (read.kind) {
    case 'loading':
      return <KkDensePanelSkeleton />;
    case 'failed':
      return (
        <KkRetryAlert
          message={LIST_FAILED_MESSAGE}
          retrying={isRetrying}
          onRetry={retry}
          retryLabel={RETRY_LABEL}
        />
      );
    case 'empty':
      return <KkEmptyState icon="live" title={NO_EVENTS_TITLE} description={NO_EVENTS_TEXT} />;
    case 'shown': {
      const sections = read.sections.map((section) => (
        <LiveDirectionListSection key={section.key} section={section} />
      ));

      return <KkPanelStack density="dense">{sections}</KkPanelStack>;
    }
  }
};
