import { usePermissions } from '@/features/session/hooks/use-permissions';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import type { EveningKind } from '../event-form';

export interface EventEditorHelpViewer {
  isEditing: boolean;
  addsPlaces: boolean;
  kind: EveningKind;
}

export const useEventEditorHelpViewer = (
  isEditing: boolean,
  kind: EveningKind,
): EventEditorHelpViewer => {
  const permissions = usePermissions();

  return { isEditing, kind, addsPlaces: permissions.has(PERMISSION_KEYS.clubManage) };
};
