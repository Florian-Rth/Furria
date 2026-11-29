import type { HistoryRecord } from '@furria/studio/edit-history';
import { useState } from 'react';
import { CHANGE_TEXT } from '@/features/act-studio/undo-copy';

export interface UndoOffer {
  text: string;
  fact: string | null;
  run: () => Promise<void>;
}

export interface UndoShown {
  text: string;
  fact: string | null;
  busy: boolean;
}

export interface EditorUndo {
  shown: UndoShown | null;
  offer: (offer: UndoOffer) => void;
  clear: () => void;
  undo: () => void;
}

const latestDoneOf = (history: readonly HistoryRecord[]): HistoryRecord | null =>
  history.find((record) => !record.undone) ?? null;

const localOfferOf = (record: HistoryRecord, undoLocal: () => void): UndoOffer | null => {
  const kind = record.kinds[0];

  return kind === undefined
    ? null
    : {
        text: CHANGE_TEXT[kind],
        fact: null,
        run: async () => {
          undoLocal();
        },
      };
};

export const useEditorUndo = (
  history: readonly HistoryRecord[],
  undoLocal: () => void,
): EditorUndo => {
  const [current, setCurrent] = useState<UndoOffer | null>(null);
  const [busy, setBusy] = useState(false);
  const latest = latestDoneOf(history);
  const latestAt = latest?.at ?? null;
  const [seenAt, setSeenAt] = useState(latestAt);

  if (latestAt !== seenAt) {
    setSeenAt(latestAt);
    if (latest !== null && (seenAt === null || latest.at > seenAt)) {
      setCurrent(localOfferOf(latest, undoLocal));
    }
  }

  return {
    shown: current === null ? null : { text: current.text, fact: current.fact, busy },
    offer: setCurrent,
    clear: () => {
      setCurrent(null);
    },
    undo: () => {
      if (current === null || busy) {
        return;
      }
      setBusy(true);
      void current
        .run()
        .catch(() => undefined)
        .finally(() => {
          setBusy(false);
          setCurrent(null);
        });
    },
  };
};
