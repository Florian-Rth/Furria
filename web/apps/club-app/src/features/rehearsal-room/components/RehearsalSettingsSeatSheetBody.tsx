import { KkRehearsalSettings } from '@furria/ui/KkRehearsalSettings';
import { KkSheet } from '@furria/ui/KkSheet';
import { KkSwitchRow } from '@furria/ui/KkSwitchRow';
import type { FC } from 'react';
import type { SeatSheet } from '../hooks/use-settings-seats';
import { MAY_EDIT, SWAP_WITH } from '../settings-copy';

interface RehearsalSettingsSeatSheetBodyProps {
  sheet: SeatSheet;
}

export const RehearsalSettingsSeatSheetBody: FC<RehearsalSettingsSeatSheetBodyProps> = ({
  sheet,
}) => {
  const { edit, targets } = sheet;
  const editNote = edit?.note ?? undefined;
  const editRow =
    edit === null ? null : (
      <KkSwitchRow
        label={MAY_EDIT}
        description={editNote}
        checked={edit.on}
        disabled={edit.disabled}
        stateChip={false}
        onChange={edit.toggle}
      />
    );
  const targetRows = targets.map((target) => (
    <KkRehearsalSettings.SeatButton
      key={target.key}
      number={target.number}
      name={target.name}
      meta={null}
      tone={target.tone}
      icon="swap"
      ariaLabel={target.ariaLabel}
      disabled={target.disabled}
      onSelect={target.swap}
    />
  ));
  const swapList =
    targetRows.length === 0 ? null : (
      <>
        <KkRehearsalSettings.Title title={SWAP_WITH} />
        <KkRehearsalSettings.Group>{targetRows}</KkRehearsalSettings.Group>
      </>
    );

  return (
    <KkSheet.Body>
      {editRow}
      {swapList}
    </KkSheet.Body>
  );
};
