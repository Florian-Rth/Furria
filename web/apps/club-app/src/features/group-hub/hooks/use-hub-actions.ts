import type { KkScreenActions } from '@furria/ui/screen-declaration';
import { useKkSheetCommands } from '@furria/ui/sheet-store';
import { useNavigate } from '@tanstack/react-router';
import { GROUP_SETTINGS_ACTION_LABEL } from '../group-hub-labels';
import { MORE_LABEL, MORE_SHEET_ID } from '../hub-dances-copy';
import { GROUP_SETTINGS_PATH } from '../hub-paths';
import type { GroupHub } from '../schemas';

export const useHubActions = (
  hub: GroupHub | undefined,
  keepsDances: boolean,
): KkScreenActions | undefined => {
  const navigate = useNavigate();
  const sheets = useKkSheetCommands();

  if (hub === undefined) {
    return undefined;
  }

  if (keepsDances) {
    return [
      {
        id: 'group-more',
        label: MORE_LABEL,
        icon: 'actions',
        onSelect: () => {
          sheets.open(MORE_SHEET_ID);
        },
      },
    ];
  }

  if (!hub.viewerMayManage) {
    return undefined;
  }

  const params = { groupId: String(hub.groupId) };

  return [
    {
      id: 'group-settings',
      label: GROUP_SETTINGS_ACTION_LABEL,
      icon: 'settings',
      link: { to: GROUP_SETTINGS_PATH, params },
      onSelect: () => {
        void navigate({ to: GROUP_SETTINGS_PATH, params });
      },
    },
  ];
};
