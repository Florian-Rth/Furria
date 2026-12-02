import type { UploadFailure } from '@furria/api-client/upload-failure';
import { songNameOf } from '@furria/studio/studio-copy';
import type { ChangeEvent } from 'react';
import { useRef, useState } from 'react';
import { startUpload } from '@/lib/media/start-upload';

export interface SongFileRow {
  key: string;
  name: string;
  share: number;
  waiting: boolean;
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

interface PickedFile {
  key: string;
  file: File;
}

interface SentFile {
  key: string;
  mediaItemId: number;
}

const sentFilesOf = (sends: readonly (SentFile | null)[]): SentFile[] =>
  sends.filter((sent): sent is SentFile => sent !== null);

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
  const drop = (keys: readonly string[]): void => {
    setRows((current) => current.filter((row) => !keys.includes(row.key)));
  };
  const pickedOf = (file: File): PickedFile => {
    counter.current += 1;

    return { key: `${Date.now()}-${counter.current}`, file };
  };
  const send = async ({ key, file }: PickedFile): Promise<SentFile | null> => {
    const handle = startUpload({ file, owner: { kind: 'act', id: actId } });
    handle.progress((progress) => {
      change(key, { share: progress.share, waiting: progress.waiting });
    });
    const outcome = await handle.done;
    if (outcome.kind === 'failed') {
      change(key, { failure: outcome.failure, waiting: false });
      return null;
    }
    if (outcome.kind !== 'sent' || outcome.mediaItemId === null) {
      drop([key]);
      return null;
    }
    change(key, { share: 1, waiting: false });

    return { key, mediaItemId: outcome.mediaItemId };
  };
  const sendAll = (files: readonly PickedFile[]): void => {
    void Promise.all(files.map(send))
      .then((sends) => {
        const sent = sentFilesOf(sends);
        drop(sent.map((file) => file.key));
        if (sent.length > 0) {
          onSent(sent.map((file) => file.mediaItemId));
        }
      })
      .catch(() => undefined);
  };

  return {
    pick: {
      multiple,
      inputRef: setInput,
      onChosen: (event) => {
        const files = [...(event.target.files ?? [])].map(pickedOf);
        event.target.value = '';
        if (files.length === 0) {
          return;
        }
        setRows((current) => [
          ...current,
          ...files.map(({ key, file }) => ({
            key,
            name: songNameOf(file.name),
            share: 0,
            waiting: false,
            failure: null,
          })),
        ]);
        sendAll(files);
      },
    },
    open: () => {
      input?.click();
    },
    rows,
    dismiss: () => {
      drop(rows.filter((row) => row.failure !== null).map((row) => row.key));
    },
  };
};
