import { KkButton } from '@furria/ui/KkButton';
import { KkErrorState } from '@furria/ui/KkErrorState';
import { KkSection } from '@furria/ui/KkSection';
import { PageLayout } from '@furria/ui/PageLayout';
import type { FC } from 'react';
import {
  LIVE_RETRY,
  LIVE_UNAVAILABLE_TEXT,
  LIVE_UNAVAILABLE_TITLE,
} from '@/features/live/live-copy';
import { useRouteRetry } from '@/lib/public-resource/use-route-retry';

export const LiveUnavailable: FC = () => {
  const retry = useRouteRetry();
  const action = <KkButton onClick={retry}>{LIVE_RETRY}</KkButton>;

  return (
    <PageLayout>
      <PageLayout.Body>
        <KkSection>
          <KkErrorState
            title={LIVE_UNAVAILABLE_TITLE}
            description={LIVE_UNAVAILABLE_TEXT}
            action={action}
          />
        </KkSection>
      </PageLayout.Body>
    </PageLayout>
  );
};
