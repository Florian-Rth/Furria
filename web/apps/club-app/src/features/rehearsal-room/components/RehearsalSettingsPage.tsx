import { KkScreen } from '@furria/ui/KkScreen';
import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { ActLoadGate } from '@/features/acts/components/ActLoadGate';
import type { ActScreenSearch } from '@/features/acts/schemas';
import { toScreenHelp } from '@/features/help/screen-help';
import { useRehearsalSettings } from '../hooks/use-rehearsal-settings';
import { SETTINGS_TITLE } from '../settings-copy';
import { RehearsalSettingsBody } from './RehearsalSettingsBody';
import { RehearsalSettingsHelp } from './RehearsalSettingsHelp';
import { RehearsalSettingsNameSheet } from './RehearsalSettingsNameSheet';
import { RehearsalSettingsSpreadSheet } from './RehearsalSettingsSpreadSheet';

interface RehearsalSettingsPageProps {
  actId: string;
  search: ActScreenSearch;
}

export const RehearsalSettingsPage: FC<RehearsalSettingsPageProps> = ({ actId, search }) => {
  const settings = useRehearsalSettings(actId, search);
  const help = toScreenHelp(<RehearsalSettingsHelp />);
  const screen =
    settings.landingPath === null ? (
      <KkScreen kind="detail" title={SETTINGS_TITLE} origin={settings.origin} help={help}>
        <RehearsalSettingsBody
          name={settings.name}
          rename={settings.rename}
          seats={settings.seats}
          archive={settings.archive}
        />
        <RehearsalSettingsNameSheet flow={settings.nameFlow} />
        <RehearsalSettingsSpreadSheet spread={settings.spread} />
      </KkScreen>
    ) : (
      <Navigate to={settings.landingPath} search={settings.originSearch} replace />
    );

  return (
    <ActLoadGate load={settings.load} title={SETTINGS_TITLE} origin={settings.origin}>
      {screen}
    </ActLoadGate>
  );
};
