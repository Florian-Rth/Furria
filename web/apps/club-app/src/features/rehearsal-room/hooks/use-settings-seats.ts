import type { HolderSeat } from '@furria/studio/studio-spots';
import { spotHoldersOf, swappedHoldersOf } from '@furria/studio/studio-spots';
import type { UseMutationResult } from '@tanstack/react-query';
import { useState } from 'react';
import { useCoEditorMutations } from '@/features/acts/api';
import type { ActStudioResponse } from '@/features/acts/schemas';
import type { SpotHolding } from '../api';
import {
  EDITS_META,
  editsAriaOf,
  LEAD_META,
  SPREAD_AGAIN,
  SPREAD_FIRST,
  SWAP_CANCEL,
  SWAP_CANCEL_ARIA,
  SWAP_LABEL,
  seatsTitleOf,
  swapAriaOf,
  swappedMessageOf,
  swapTargetAriaOf,
  swapTargetOf,
  unseatedTitleOf,
} from '../settings-copy';
import type { SeatEditing, SeatView } from '../settings-view';
import { sameSeat, seatsViewOf } from '../settings-view';

export type SeatTone = 'held' | 'open';

export interface SeatEdit {
  on: boolean;
  label: string;
  disabled: boolean;
  toggle: () => void;
}

export interface SeatSwap {
  label: string;
  ariaLabel: string;
  disabled: boolean;
  swap: () => void;
}

export interface SettingsSeatRow {
  key: string;
  number: number | null;
  name: string;
  meta: string | null;
  tone: SeatTone;
  picked: boolean;
  edit: SeatEdit | null;
  swap: SeatSwap | null;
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
  spread: SeatsSpread | null;
}

const META: Record<SeatEditing, string | null> = {
  lead: LEAD_META,
  coEditor: EDITS_META,
  none: null,
};

export const useSettingsSeats = (
  data: ActStudioResponse | undefined,
  holding: UseMutationResult<void, Error, SpotHolding>,
  openSpread: () => void,
): SettingsSeats | null => {
  const coEditors = useCoEditorMutations();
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

  const pickSwapOf = (row: SeatView): SeatSwap => ({
    label: SWAP_LABEL,
    ariaLabel: swapAriaOf(row.name),
    disabled: busy,
    swap: () => {
      setPicked(row.seat);
    },
  });

  const targetSwapOf = (row: SeatView, from: SeatView): SeatSwap => {
    const swapped = swappedHoldersOf(holders, from.seat, row.seat);

    return {
      label: swapTargetOf(from.shortName),
      ariaLabel: swapTargetAriaOf(row.name, from.shortName),
      disabled: swapped === null || busy,
      swap: () => {
        if (swapped !== null) {
          setPicked(null);
          holding.mutate({
            actId,
            holderIds: swapped,
            message: swappedMessageOf(from.shortName, row.shortName),
            undoHolderIds: holders,
          });
        }
      },
    };
  };

  const cancelSwap: SeatSwap = {
    label: SWAP_CANCEL,
    ariaLabel: SWAP_CANCEL_ARIA,
    disabled: false,
    swap: () => {
      setPicked(null);
    },
  };

  const swapOf = (row: SeatView): SeatSwap | null => {
    if (!canSwap || (row.seat.kind === 'none' && holders.length === 0)) {
      return null;
    }
    if (pickedRow === null) {
      return pickSwapOf(row);
    }

    return sameSeat(row.seat, pickedRow.seat) ? cancelSwap : targetSwapOf(row, pickedRow);
  };

  const editOf = (row: SeatView): SeatEdit | null => {
    const person = row.person;

    if (!canGrant || person === null) {
      return null;
    }

    return {
      on: person.editing !== 'none',
      label: editsAriaOf(person.name),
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

  const rowOf = (row: SeatView): SettingsSeatRow => ({
    key: row.key,
    number: row.number,
    name: row.name,
    meta: row.person === null ? null : META[row.person.editing],
    tone: row.person === null ? 'open' : 'held',
    picked: pickedRow !== null && sameSeat(row.seat, pickedRow.seat),
    edit: editOf(row),
    swap: swapOf(row),
  });

  return {
    seatedTitle: seatsTitleOf(view.seated.length),
    unseatedTitle: unseatedTitleOf(view.unseated.length),
    seated: view.seated.map(rowOf),
    unseated: view.unseated.map(rowOf),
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
