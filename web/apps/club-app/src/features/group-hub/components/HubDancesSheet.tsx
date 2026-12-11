import { KkNote } from '@furria/ui/KkNote';
import { KkSheet } from '@furria/ui/KkSheet';
import type { KkSheetAction } from '@furria/ui/sheet-actions';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import type { HubDanceTools } from '../hooks/use-hub-dance-tools';
import {
  ANOTHER_DANCE_LABEL,
  DANCES_EMPTY,
  DANCES_LABEL,
  DANCES_SHEET_ID,
  SHEET_CLOSE,
} from '../hub-dances-copy';
import { HubDanceListRow } from './HubDanceListRow';

interface HubDancesSheetProps {
  tools: HubDanceTools;
}

export const HubDancesSheet: FC<HubDancesSheetProps> = ({ tools }) => {
  const another: KkSheetAction = {
    label: ANOTHER_DANCE_LABEL,
    onClick: tools.newDance.start,
    disabled: tools.sessionYear === null,
  };
  const rows = tools.dances.map((dance) => (
    <HubDanceListRow key={dance.actId} dance={dance} tools={tools} />
  ));
  const list = rows.length === 0 ? <KkNote>{DANCES_EMPTY}</KkNote> : <Stack>{rows}</Stack>;

  return (
    <KkSheet id={DANCES_SHEET_ID} title={DANCES_LABEL} closeLabel={SHEET_CLOSE}>
      <KkSheet.Body>{list}</KkSheet.Body>
      <KkSheet.Actions primary={another} />
    </KkSheet>
  );
};
