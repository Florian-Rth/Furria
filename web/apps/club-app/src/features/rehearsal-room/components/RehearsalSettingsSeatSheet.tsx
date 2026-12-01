import { KkSheet } from '@furria/ui/KkSheet';
import type { FC } from 'react';
import type { SeatSheet } from '../hooks/use-settings-seats';
import { SEAT_CLOSE, SEAT_SHEET_ID } from '../settings-copy';
import { RehearsalSettingsSeatSheetBody } from './RehearsalSettingsSeatSheetBody';

interface RehearsalSettingsSeatSheetProps {
  sheet: SeatSheet | null;
}

export const RehearsalSettingsSeatSheet: FC<RehearsalSettingsSeatSheetProps> = ({ sheet }) => {
  const title = sheet?.title ?? '';
  const body = sheet === null ? null : <RehearsalSettingsSeatSheetBody sheet={sheet} />;

  return (
    <KkSheet id={SEAT_SHEET_ID} title={title} closeLabel={SEAT_CLOSE}>
      {body}
    </KkSheet>
  );
};
