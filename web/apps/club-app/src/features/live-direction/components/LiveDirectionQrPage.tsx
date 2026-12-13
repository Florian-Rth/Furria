import type { FC } from 'react';
import { LIVE_DIRECTION_ORIGIN, LIVE_DIRECTION_TITLE } from '@/features/session/app-sections';
import { RequireScreenPermission } from '@/features/session/components/RequireScreenPermission';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { LiveDirectionQrScreen } from './LiveDirectionQrScreen';

export const LiveDirectionQrPage: FC = () => (
  <RequireScreenPermission
    permissionKey={PERMISSION_KEYS.eventsLiveDirection}
    title={LIVE_DIRECTION_TITLE}
    origin={LIVE_DIRECTION_ORIGIN}
  >
    <LiveDirectionQrScreen />
  </RequireScreenPermission>
);
