import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import { KkSheet } from '@furria/ui/KkSheet';
import { useKkSheetCommands } from '@furria/ui/sheet-store';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { GROUP_LOGOS_ENTRY, GROUP_SETTINGS_ACTION_LABEL } from '../group-hub-labels';
import { useKeepsGroupLogos } from '../hooks/use-keeps-group-logos';
import {
  DANCES_LABEL,
  DANCES_SHEET_ID,
  MORE_LABEL,
  MORE_SHEET_ID,
  SHEET_CLOSE,
} from '../hub-dances-copy';
import { GROUP_PRINT_LOGOS_PATH, GROUP_SETTINGS_PATH } from '../hub-paths';
import type { GroupHub } from '../schemas';

interface HubMoreSheetProps {
  hub: GroupHub;
}

export const HubMoreSheet: FC<HubMoreSheetProps> = ({ hub }) => {
  const sheets = useKkSheetCommands();
  const keepsLogos = useKeepsGroupLogos(hub) === true;
  const openDances = (): void => {
    sheets.open(DANCES_SHEET_ID);
  };
  const settingsLink = {
    component: Link,
    to: GROUP_SETTINGS_PATH,
    params: { groupId: String(hub.groupId) },
  };
  const logosLink = {
    component: Link,
    to: GROUP_PRINT_LOGOS_PATH,
    params: { groupId: String(hub.groupId) },
  };
  const logos = keepsLogos ? (
    <KkRehearsalPractice.MenuRow
      label={GROUP_LOGOS_ENTRY}
      icon="shapes"
      link={logosLink}
      onSelect={sheets.close}
    />
  ) : null;
  const settings = hub.viewerMayManage ? (
    <KkRehearsalPractice.MenuRow
      label={GROUP_SETTINGS_ACTION_LABEL}
      icon="settings"
      link={settingsLink}
      onSelect={sheets.close}
    />
  ) : null;

  return (
    <KkSheet id={MORE_SHEET_ID} title={MORE_LABEL} closeLabel={SHEET_CLOSE}>
      <KkRehearsalPractice.Menu>
        <KkRehearsalPractice.MenuRow label={DANCES_LABEL} icon="music" onSelect={openDances} />
        {logos}
        {settings}
      </KkRehearsalPractice.Menu>
    </KkSheet>
  );
};
