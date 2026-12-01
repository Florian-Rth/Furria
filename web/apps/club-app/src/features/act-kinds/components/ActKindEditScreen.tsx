import type { FC } from 'react';
import { PLANNER_PERMISSION_KEYS } from '@/features/running-order/hooks/use-plans-running-order';
import { RequireAnyScreenPermission } from '@/features/session/components/RequireAnyScreenPermission';
import { EDIT_TITLE } from '../act-kinds-copy';
import { ACT_KINDS_ORIGIN } from '../act-kinds-paths';
import { ActKindEditLoad } from './ActKindEditLoad';

interface ActKindEditScreenProps {
  actKindId: number | null;
}

export const ActKindEditScreen: FC<ActKindEditScreenProps> = ({ actKindId }) => (
  <RequireAnyScreenPermission
    permissionKeys={PLANNER_PERMISSION_KEYS}
    title={EDIT_TITLE}
    origin={ACT_KINDS_ORIGIN}
  >
    <ActKindEditLoad actKindId={actKindId} />
  </RequireAnyScreenPermission>
);
