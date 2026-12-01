import type { SpotHolders } from '@furria/studio/studio-spots';
import { spotHoldersOf, swappedHoldersOf } from '@furria/studio/studio-spots';
import type { KkRehearsalSettingsSeatTone } from '@furria/ui/KkRehearsalSettings';
import { useSpotWrites } from '../api';
import { useEditor } from '../edit-context';
import {
  freedTextOf,
  HOLDER_SWAP,
  HOLDS_HERE,
  heldTextOf,
  holderSwapLabelOf,
  holderTitleOf,
  LEAVE_FREE,
} from '../edit-copy';
import { useFormation } from '../formation-context';
import type { SeatView } from '../settings-view';
import { seatsViewOf } from '../settings-view';

const NO_EDITORS = { leadIds: new Set<number>(), coEditorIds: new Set<number>() };

export interface HolderSwap {
  label: string;
  ariaLabel: string;
  disabled: boolean;
  swap: () => void;
}

export interface HolderRow {
  key: string;
  number: number | null;
  name: string;
  meta: string | null;
  tone: KkRehearsalSettingsSeatTone;
  swap: HolderSwap | null;
}

export interface HolderFree {
  label: string;
  disabled: boolean;
  select: () => void;
}

export interface SpotHoldersSheet {
  open: boolean;
  title: string;
  rows: readonly HolderRow[];
  free: HolderFree | null;
  close: () => void;
}

export const useSpotHolders = (): SpotHoldersSheet | null => {
  const { actId, studio, cast, undo } = useEditor();
  const holders = useSpotWrites(actId);
  const { selection, sheet, closeSheet } = useFormation();
  const ordered = [...studio.spots].sort((left, right) => left.number - right.number);
  const index = ordered.findIndex((spot) => spot.spotId === selection.single);
  const spot = ordered[index];

  if (spot === undefined) {
    return null;
  }

  const view = seatsViewOf(studio, cast, NO_EDITORS);
  const current = spotHoldersOf(studio.spots);
  const here = { kind: 'spot', index } as const;
  const busy = holders.isPending;

  const write = (next: SpotHolders, text: string): void => {
    closeSheet();
    undo.clear();
    void holders
      .mutateAsync(next)
      .then(() => {
        undo.offer({ text, fact: null, run: () => holders.mutateAsync(current) });
      })
      .catch(() => undefined);
  };

  const rowOf = (seat: SeatView): HolderRow | null => {
    const person = seat.person;
    if (person === null) {
      return null;
    }
    const holdsHere = seat.seat.kind === 'spot' && seat.seat.index === index;
    const swapped = holdsHere ? null : swappedHoldersOf(current, here, seat.seat);

    return {
      key: seat.key,
      number: seat.number,
      name: seat.name,
      meta: holdsHere ? HOLDS_HERE : null,
      tone: 'held',
      swap:
        swapped === null
          ? null
          : {
              label: HOLDER_SWAP,
              ariaLabel: holderSwapLabelOf(person.name, spot.number),
              disabled: busy,
              swap: () => {
                write(swapped, heldTextOf(person.shortName, spot.number));
              },
            },
    };
  };

  const seated = view.seated.flatMap((seat) => {
    const row = rowOf(seat);

    return row === null ? [] : [row];
  });
  const holding = seated.filter((row) => row.swap === null);
  const others = seated.filter((row) => row.swap !== null);
  const unseated = view.unseated.flatMap((seat) => {
    const row = rowOf(seat);

    return row === null ? [] : [row];
  });

  return {
    open: sheet === 'holders',
    title: holderTitleOf(spot.number),
    rows: [...holding, ...others, ...unseated],
    free:
      spot.person === null
        ? null
        : {
            label: LEAVE_FREE,
            disabled: busy,
            select: () => {
              write(
                current.map((holder, at) => (at === index ? null : holder)),
                freedTextOf(spot.number),
              );
            },
          },
    close: closeSheet,
  };
};
