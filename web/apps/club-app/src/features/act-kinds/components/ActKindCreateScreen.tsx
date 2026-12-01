import type { FC } from 'react';
import { PLANNER_PERMISSION_KEYS } from '@/features/running-order/hooks/use-plans-running-order';
import { RequireAnyScreenPermission } from '@/features/session/components/RequireAnyScreenPermission';
import { CREATE_TITLE } from '../act-kinds-copy';
import { ACT_KINDS_ORIGIN } from '../act-kinds-paths';
import { ActKindEditor } from './ActKindEditor';

export const ActKindCreateScreen: FC = () => (
  <RequireAnyScreenPermission
    permissionKeys={PLANNER_PERMISSION_KEYS}
    title={CREATE_TITLE}
    origin={ACT_KINDS_ORIGIN}
  >
    <ActKindEditor kind={null} />
  </RequireAnyScreenPermission>
);
