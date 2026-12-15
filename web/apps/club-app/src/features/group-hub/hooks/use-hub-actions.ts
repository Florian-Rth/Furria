import type { KkScreenActions } from '@furria/ui/screen-declaration';
import { useKkSheetCommands } from '@furria/ui/sheet-store';
import { useNavigate } from '@tanstack/react-router';
import { GROUP_LOGOS_ENTRY, GROUP_SETTINGS_ACTION_LABEL } from '../group-hub-labels';
import { MORE_LABEL, MORE_SHEET_ID } from '../hub-dances-copy';
import { GROUP_PRINT_LOGOS_PATH, GROUP_SETTINGS_PATH } from '../hub-paths';
import type { GroupHub } from '../schemas';
import { useKeepsGroupLogos } from './use-keeps-group-logos';

export const useHubActions = (
  hub: GroupHub | undefined,
  keepsDances: boolean,
): KkScreenActions | undefined => {
  const navigate = useNavigate();
  const sheets = useKkSheetCommands();
  const keepsLogos = useKeepsGroupLogos(hub) === true;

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

  const params = { groupId: String(hub.groupId) };
  const logos = {
    id: 'group-print-logos',
    label: GROUP_LOGOS_ENTRY,
    icon: 'shapes',
    link: { to: GROUP_PRINT_LOGOS_PATH, params },
    onSelect: () => {
      void navigate({ to: GROUP_PRINT_LOGOS_PATH, params });
    },
  } as const;
  const settings = {
    id: 'group-settings',
    label: GROUP_SETTINGS_ACTION_LABEL,
    icon: 'settings',
    link: { to: GROUP_SETTINGS_PATH, params },
    onSelect: () => {
      void navigate({ to: GROUP_SETTINGS_PATH, params });
    },
  } as const;

  if (!hub.viewerMayManage) {
    return keepsLogos ? [logos] : undefined;
  }

  return keepsLogos ? [logos, settings] : [settings];
};
