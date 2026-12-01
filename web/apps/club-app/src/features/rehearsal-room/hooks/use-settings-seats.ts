import type { HolderSeat } from '@furria/studio/studio-spots';
import { spotHoldersOf, swappedHoldersOf } from '@furria/studio/studio-spots';
import type { KkRehearsalSettingsSeatTone as SeatTone } from '@furria/ui/KkRehearsalSettings';
import { useKkSheetCommands } from '@furria/ui/sheet-store';
import type { UseMutationResult } from '@tanstack/react-query';
import { useState } from 'react';
import { useCoEditorMutations } from '@/features/acts/api';
import type { ActStudioResponse } from '@/features/acts/schemas';
import type { SpotHolding } from '../api';
import {
  EDITS_META,
  LEAD_META,
  SEAT_SHEET_ID,
  SPREAD_AGAIN,
  SPREAD_FIRST,
  seatOpenAriaOf,
  seatsTitleOf,
  seatTitleOf,
  swappedMessageOf,
  swapTargetAriaOf,
  unseatedTitleOf,
} from '../settings-copy';
import type { SeatEditing, SeatView } from '../settings-view';
import { sameSeat, seatsViewOf } from '../settings-view';

export interface SettingsSeatRow {
  key: string;
  number: number | null;
  name: string;
  meta: string | null;
  tone: SeatTone;
  openLabel: string;
  open: (() => void) | null;
}

export interface SeatEdit {
  on: boolean;
  note: string | null;
  disabled: boolean;
  toggle: () => void;
}

export interface SeatTarget {
  key: string;
  number: number | null;
  name: string;
  tone: SeatTone;
  ariaLabel: string;
  disabled: boolean;
  swap: () => void;
}

export interface SeatSheet {
  title: string;
  edit: SeatEdit | null;
  targets: SeatTarget[];
}

export interface SeatsSpread {
  label: string;
  disabled: boolean;
  select: () => void;
}

export interface SettingsSeats {
  seatedTitle: string;
  unseatedTitle: string;
  seated: SettingsSeatRow[];
  unseated: SettingsSeatRow[];
  sheet: SeatSheet | null;
  spread: SeatsSpread | null;
}

const META: Record<SeatEditing, string | null> = {
  lead: LEAD_META,
  coEditor: EDITS_META,
  none: null,
};

const toneOf = (row: SeatView): SeatTone => (row.person === null ? 'open' : 'held');

export const useSettingsSeats = (
  data: ActStudioResponse | undefined,
  holding: UseMutationResult<void, Error, SpotHolding>,
  openSpread: () => void,
): SettingsSeats | null => {
  const coEditors = useCoEditorMutations();
  const sheets = useKkSheetCommands();
  const [picked, setPicked] = useState<HolderSeat | null>(null);
  const studio = data?.studio ?? null;
  const view =
    data === undefined || studio === null
      ? null
      : seatsViewOf(studio, data.act.cast, {
          leadIds: new Set(data.groupLeadIds),
          coEditorIds: new Set(data.coEditors.map((coEditor) => coEditor.personId)),
        });
  const rows = view === null ? [] : [...view.seated, ...view.unseated];
  const pickedRow =
    picked === null ? null : (rows.find((row) => sameSeat(row.seat, picked)) ?? null);

  if (picked !== null && pickedRow === null) {
    setPicked(null);
  }

  if (data === undefined || studio === null || view === null) {
    return null;
  }

  const actId = data.act.actId;
  const canSwap = data.viewer.canEditStudio;
  const canGrant = data.viewer.canGrantCoEditors;
  const holders = spotHoldersOf(studio.spots);
  const busy = holding.isPending;
  const editsBusy = coEditors.grant.isPending || coEditors.revoke.isPending;

  const swapsOf = (row: SeatView): boolean =>
    canSwap && rows.length > 1 && !(row.seat.kind === 'none' && holders.length === 0);

  const grantsOf = (row: SeatView): boolean => canGrant && row.person !== null;

  const targetOf = (row: SeatView, from: SeatView): SeatTarget => {
    const swapped = swappedHoldersOf(holders, from.seat, row.seat);

    return {
      key: row.key,
      number: row.number,
      name: row.name,
      tone: toneOf(row),
      ariaLabel: swapTargetAriaOf(row.name, from.shortName),
      disabled: swapped === null || busy,
      swap: () => {
        if (swapped === null) {
          return;
        }
        sheets.close();
        holding.mutate({
          actId,
          holderIds: swapped,
          message: swappedMessageOf(from.shortName, row.shortName),
          undoHolderIds: holders,
        });
      },
    };
  };

  const editOf = (row: SeatView): SeatEdit | null => {
    const person = row.person;

    if (!canGrant || person === null) {
      return null;
    }

    return {
      on: person.editing !== 'none',
      note: person.editing === 'lead' ? LEAD_META : null,
      disabled: person.editing === 'lead' || editsBusy,
      toggle: () => {
        const input = { actId, personId: person.personId, name: person.name };

        if (person.editing === 'coEditor') {
          coEditors.revoke.mutate(input);
        } else {
          coEditors.grant.mutate(input);
        }
      },
    };
  };

  const sheetOf = (row: SeatView): SeatSheet => ({
    title: seatTitleOf(row.number, row.name),
    edit: editOf(row),
    targets: swapsOf(row)
      ? rows.filter((other) => !sameSeat(other.seat, row.seat)).map((other) => targetOf(other, row))
      : [],
  });

  const rowOf = (row: SeatView): SettingsSeatRow => ({
    key: row.key,
    number: row.number,
    name: row.name,
    meta: row.person === null ? null : META[row.person.editing],
    tone: toneOf(row),
    openLabel: seatOpenAriaOf(row.number, row.name),
    open:
      swapsOf(row) || grantsOf(row)
        ? () => {
            setPicked(row.seat);
            sheets.open(SEAT_SHEET_ID);
          }
        : null,
  });

  return {
    seatedTitle: seatsTitleOf(view.seated.length),
    unseatedTitle: unseatedTitleOf(view.unseated.length),
    seated: view.seated.map(rowOf),
    unseated: view.unseated.map(rowOf),
    sheet: pickedRow === null ? null : sheetOf(pickedRow),
    spread: canSwap
      ? {
          label: holders.length === 0 ? SPREAD_FIRST : SPREAD_AGAIN,
          disabled: busy,
          select: () => {
            setPicked(null);
            openSpread();
          },
        }
      : null,
  };
};
