import type { FC } from 'react';
import { PLANNER_PERMISSION_KEYS } from '@/features/running-order/hooks/use-plans-running-order';
import { RequireAnyScreenPermission } from '@/features/session/components/RequireAnyScreenPermission';
import { ACT_KINDS_TITLE } from '../act-kinds-copy';
import { ACTS_ORIGIN } from '../act-kinds-paths';
import { ActKindsScreen } from './ActKindsScreen';

export const ActKindsPage: FC = () => (
  <RequireAnyScreenPermission
    permissionKeys={PLANNER_PERMISSION_KEYS}
    title={ACT_KINDS_TITLE}
    origin={ACTS_ORIGIN}
  >
    <ActKindsScreen />
  </RequireAnyScreenPermission>
);
