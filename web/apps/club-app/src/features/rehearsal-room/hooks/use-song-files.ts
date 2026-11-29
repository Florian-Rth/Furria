import type { UploadFailure } from '@furria/api-client/upload-failure';
import { songNameOf } from '@furria/studio/studio-copy';
import type { ChangeEvent } from 'react';
import { useRef, useState } from 'react';
import { startUpload } from '@/lib/media/start-upload';

export interface SongFileRow {
  key: string;
  name: string;
  share: number;
  failure: UploadFailure | null;
}

export interface SongFilePick {
  multiple: boolean;
  inputRef: (node: HTMLInputElement | null) => void;
  onChosen: (event: ChangeEvent<HTMLInputElement>) => void;
}

export interface SongFiles {
  pick: SongFilePick;
  open: () => void;
  rows: readonly SongFileRow[];
  dismiss: () => void;
}

const sentIdsOf = (ids: readonly (number | null)[]): number[] =>
  ids.filter((id): id is number => id !== null);

export const useSongFiles = (
  actId: number,
  multiple: boolean,
  onSent: (mediaItemIds: readonly number[]) => void,
): SongFiles => {
  const [rows, setRows] = useState<readonly SongFileRow[]>([]);
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const counter = useRef(0);

  const change = (key: string, patch: Partial<SongFileRow>): void => {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };
  const drop = (key: string): void => {
    setRows((current) => current.filter((row) => row.key !== key));
  };
  const send = async (file: File): Promise<number | null> => {
    counter.current += 1;
    const key = `${Date.now()}-${counter.current}`;
    const handle = startUpload({ file, owner: { kind: 'act', id: actId } });
    setRows((current) => [
      ...current,
      { key, name: songNameOf(file.name), share: 0, failure: null },
    ]);
    handle.progress((progress) => {
      change(key, { share: progress.share });
    });
    const outcome = await handle.done;
    if (outcome.kind === 'failed') {
      change(key, { failure: outcome.failure });
      return null;
    }
    drop(key);

    return outcome.kind === 'sent' ? outcome.mediaItemId : null;
  };

  return {
    pick: {
      multiple,
      inputRef: setInput,
      onChosen: (event) => {
        const files = [...(event.target.files ?? [])];
        event.target.value = '';
        if (files.length === 0) {
          return;
        }
        void Promise.all(files.map(send))
          .then((ids) => {
            const sent = sentIdsOf(ids);
            if (sent.length > 0) {
              onSent(sent);
            }
          })
          .catch(() => undefined);
      },
    },
    open: () => {
      input?.click();
    },
    rows,
    dismiss: () => {
      setRows((current) => current.filter((row) => row.failure === null));
    },
  };
};
