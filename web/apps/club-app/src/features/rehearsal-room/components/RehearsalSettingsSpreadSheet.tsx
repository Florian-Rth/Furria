import { KkMeta } from '@furria/ui/KkMeta';
import { KkNote } from '@furria/ui/KkNote';
import { KkOrderPick } from '@furria/ui/KkOrderPick';
import { KkSheet } from '@furria/ui/KkSheet';
import type { KkSheetAction } from '@furria/ui/sheet-actions';
import type { FC } from 'react';
import { SpotOrderRow } from '@/features/group-hub/components/SpotOrderRow';
import {
  SHEET_CLOSE,
  SPOTS_LIST_LABEL,
  SPOTS_NO_MEMBERS,
} from '@/features/group-hub/hub-dances-copy';
import type { SettingsSpread } from '../hooks/use-settings-spread';
import { SPREAD_LEAD, SPREAD_SHEET_ID, SPREAD_TITLE } from '../settings-copy';

interface RehearsalSettingsSpreadSheetProps {
  spread: SettingsSpread;
}

export const RehearsalSettingsSpreadSheet: FC<RehearsalSettingsSpreadSheetProps> = ({ spread }) => {
  const commit: KkSheetAction = {
    label: spread.actionLabel,
    onClick: spread.commit,
    disabled: !spread.canCommit,
    loading: spread.busy,
  };
  const rows = spread.candidates.map((candidate) => (
    <SpotOrderRow
      key={candidate.personId}
      candidate={candidate}
      holderIds={spread.holderIds}
      onToggle={spread.toggle}
    />
  ));
  const list =
    rows.length === 0 ? (
      <KkNote>{SPOTS_NO_MEMBERS}</KkNote>
    ) : (
      <KkOrderPick label={SPOTS_LIST_LABEL}>{rows}</KkOrderPick>
    );

  return (
    <KkSheet id={SPREAD_SHEET_ID} title={SPREAD_TITLE} closeLabel={SHEET_CLOSE}>
      <KkSheet.Body>
        <KkMeta>{SPREAD_LEAD}</KkMeta>
        {list}
      </KkSheet.Body>
      <KkSheet.Actions primary={commit} />
    </KkSheet>
  );
};
