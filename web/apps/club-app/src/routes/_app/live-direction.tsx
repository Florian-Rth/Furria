import { createFileRoute } from '@tanstack/react-router';
import type { FC } from 'react';
import { LiveDirectionListPage } from '@/features/live-direction/components/LiveDirectionListPage';
import {
  LIVE_DIRECTION_KEYS,
  LIVE_DIRECTION_TITLE,
  MORE_SECTION,
} from '@/features/session/app-sections';
import { RequireAnyScreenPermission } from '@/features/session/components/RequireAnyScreenPermission';

const LiveDirectionRoute: FC = () => (
  <RequireAnyScreenPermission
    permissionKeys={LIVE_DIRECTION_KEYS}
    title={LIVE_DIRECTION_TITLE}
    section={MORE_SECTION}
  >
    <LiveDirectionListPage />
  </RequireAnyScreenPermission>
);

export const Route = createFileRoute('/_app/live-direction')({
  component: LiveDirectionRoute,
});
