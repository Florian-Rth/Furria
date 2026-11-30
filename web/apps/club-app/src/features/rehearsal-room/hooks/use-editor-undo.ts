import type { HistoryRecord } from '@furria/studio/edit-history';
import { useEffect, useState } from 'react';
import { CHANGE_TEXT } from '@/features/act-studio/undo-copy';

export type UndoAction = 'undo' | 'check';

export interface UndoOffer {
  text: string;
  fact: string | null;
  action?: UndoAction;
  run: () => Promise<void>;
}

export interface UndoShown {
  text: string;
  fact: string | null;
  action: UndoAction;
  busy: boolean;
}

export interface UndoName {
  text: string;
  fact: string | null;
}

export interface EditorUndo {
  shown: UndoShown | null;
  offer: (offer: UndoOffer) => void;
  name: (name: UndoName) => void;
  clear: () => void;
  undo: () => void;
}

const SHOWN_MS = 6000;

const latestDoneOf = (history: readonly HistoryRecord[]): HistoryRecord | null =>
  history.find((record) => !record.undone) ?? null;

const localOfferOf = (
  record: HistoryRecord,
  undoLocal: () => void,
  name: UndoName | null,
): UndoOffer | null => {
  const kind = record.kinds[0];

  return kind === undefined
    ? null
    : {
        text: name?.text ?? CHANGE_TEXT[kind],
        fact: name?.fact ?? null,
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
  const [name, setName] = useState<UndoName | null>(null);
  const latest = latestDoneOf(history);
  const latestAt = latest?.at ?? null;
  const [seenAt, setSeenAt] = useState(latestAt);

  if (latestAt !== seenAt) {
    setSeenAt(latestAt);
    if (latest !== null && (seenAt === null || latest.at > seenAt)) {
      setCurrent(localOfferOf(latest, undoLocal, name));
    }
    setName(null);
  }

  useEffect(() => {
    if (current === null || busy) {
      return;
    }

    const timer = window.setTimeout(() => {
      setCurrent(null);
    }, SHOWN_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [current, busy]);

  return {
    shown:
      current === null
        ? null
        : { text: current.text, fact: current.fact, action: current.action ?? 'undo', busy },
    offer: (offer) => {
      setName(null);
      setCurrent(offer);
    },
    name: setName,
    clear: () => {
      setName(null);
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
