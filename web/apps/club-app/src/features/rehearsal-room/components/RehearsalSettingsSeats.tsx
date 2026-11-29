import { KkRehearsalSettings } from '@furria/ui/KkRehearsalSettings';
import type { FC } from 'react';
import type { SettingsSeats } from '../hooks/use-settings-seats';
import { RehearsalSettingsSeat } from './RehearsalSettingsSeat';

interface RehearsalSettingsSeatsProps {
  seats: SettingsSeats;
}

export const RehearsalSettingsSeats: FC<RehearsalSettingsSeatsProps> = ({ seats }) => {
  const seatedRows = seats.seated.map((row) => <RehearsalSettingsSeat key={row.key} row={row} />);
  const unseatedRows = seats.unseated.map((row) => (
    <RehearsalSettingsSeat key={row.key} row={row} />
  ));
  const spread =
    seats.spread === null ? null : (
      <KkRehearsalSettings.HeadAction
        label={seats.spread.label}
        disabled={seats.spread.disabled}
        onSelect={seats.spread.select}
      />
    );
  const seated =
    seatedRows.length === 0 ? null : (
      <>
        <KkRehearsalSettings.Head>
          <KkRehearsalSettings.Title title={seats.seatedTitle} />
          {spread}
        </KkRehearsalSettings.Head>
        <KkRehearsalSettings.Group label={seats.seatedTitle}>
          {seatedRows}
        </KkRehearsalSettings.Group>
      </>
    );
  const unseatedAction = seatedRows.length === 0 ? spread : null;
  const unseated =
    unseatedRows.length === 0 ? null : (
      <>
        <KkRehearsalSettings.Head>
          <KkRehearsalSettings.Title title={seats.unseatedTitle} />
          {unseatedAction}
        </KkRehearsalSettings.Head>
        <KkRehearsalSettings.Group label={seats.unseatedTitle}>
          {unseatedRows}
        </KkRehearsalSettings.Group>
      </>
    );

  return (
    <>
      {seated}
      {unseated}
    </>
  );
};
