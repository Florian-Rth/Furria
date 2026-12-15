import type { UploadFailure } from '@furria/api-client/upload-failure';
import { uploadFailureOfStatus } from '@furria/api-client/upload-failure';
import type { KkCrop } from '@furria/ui/image-crop';

export type UploadOwner =
  | { kind: 'person' | 'group' | 'news' | 'event' | 'act' | 'session'; id: number }
  | { kind: 'gallery'; albumId: number | null }
  | { kind: 'website'; slot: string; position: number; aspect: number }
  | { kind: 'link'; uploaderName: string | null }
  | { kind: 'intake' }
  | { kind: 'clothingArticle'; id: number; side: 'front' | 'back' }
  | { kind: 'printLogo'; id: number };

export interface MediaUpload {
  file: File;
  owner: UploadOwner;
  crop?: KkCrop | null;
}

export interface UploadProgress {
  sent: number;
  total: number;
  share: number;
  waiting: boolean;
}

export type UploadOutcome =
  | { kind: 'sent'; mediaItemId: number | null }
  | { kind: 'failed'; failure: UploadFailure }
  | { kind: 'stopped' };

export interface UploadHandle {
  progress: (listener: (progress: UploadProgress) => void) => () => void;
  cancel: () => void;
  pause: () => void;
  done: Promise<UploadOutcome>;
}

export interface TransportEvents {
  onProgress: (sent: number, total: number) => void;
  onWaiting: (waiting: boolean) => void;
  onSuccess: (mediaItemId: number | null) => void;
  onError: (status: number | null) => void;
}

export interface TransportRun {
  stop: (discard: boolean) => void;
}

export type UploadTransport = (
  file: File,
  metadata: Record<string, string>,
  events: TransportEvents,
) => TransportRun;

const ownerTokenOf = (owner: UploadOwner): string => {
  switch (owner.kind) {
    case 'gallery':
      return 'gallery';
    case 'website':
      return `website:${owner.slot}:${owner.position}`;
    case 'link':
      return 'link';
    case 'intake':
      return 'intake';
    case 'clothingArticle':
      return `clothing-article:${owner.id}:${owner.side}`;
    case 'printLogo':
      return `print-logo:${owner.id}`;
    default:
      return `${owner.kind}:${owner.id}`;
  }
};

const albumOf = (owner: UploadOwner): Record<string, string> =>
  owner.kind === 'gallery' && owner.albumId !== null ? { album: String(owner.albumId) } : {};

const aspectOf = (owner: UploadOwner): Record<string, string> =>
  owner.kind === 'website' ? { aspect: String(owner.aspect) } : {};

const cropOf = (crop: KkCrop | null | undefined): Record<string, string> =>
  crop === null || crop === undefined
    ? {}
    : { crop: [crop.left, crop.top, crop.width, crop.height].join(',') };

const linkMetadataOf = (file: File, uploaderName: string | null): Record<string, string> =>
  uploaderName === null || uploaderName.trim() === ''
    ? { filename: file.name }
    : { filename: file.name, name: uploaderName.trim() };

const ownerMetadataOf = ({ file, owner, crop }: MediaUpload): Record<string, string> => ({
  owner: ownerTokenOf(owner),
  filename: file.name,
  ...albumOf(owner),
  ...aspectOf(owner),
  ...cropOf(crop),
});

const metadataOf = ({ file, owner, crop }: MediaUpload): Record<string, string> =>
  owner.kind === 'link'
    ? linkMetadataOf(file, owner.uploaderName)
    : ownerMetadataOf({ file, owner, crop });

export const uploadVia = (transport: UploadTransport, upload: MediaUpload): UploadHandle => {
  const listeners = new Set<(progress: UploadProgress) => void>();
  let settle: (outcome: UploadOutcome) => void = () => undefined;
  let isOpen = true;
  const done = new Promise<UploadOutcome>((resolve) => {
    settle = resolve;
  });
  const finish = (outcome: UploadOutcome): void => {
    if (isOpen) {
      isOpen = false;
      listeners.clear();
      settle(outcome);
    }
  };
  let latest: UploadProgress = { sent: 0, total: upload.file.size, share: 0, waiting: false };
  const announce = (progress: UploadProgress): void => {
    latest = progress;
    for (const listener of listeners) {
      listener(progress);
    }
  };
  const run = transport(upload.file, metadataOf(upload), {
    onProgress: (sent, total) => {
      announce({ sent, total, share: total === 0 ? 0 : sent / total, waiting: false });
    },
    onWaiting: (waiting) => {
      announce({ ...latest, waiting });
    },
    onSuccess: (mediaItemId) => {
      finish({ kind: 'sent', mediaItemId });
    },
    onError: (status) => {
      finish({ kind: 'failed', failure: uploadFailureOfStatus(status) });
    },
  });
  const stop = (discard: boolean): void => {
    if (isOpen) {
      run.stop(discard);
      finish({ kind: 'stopped' });
    }
  };

  return {
    progress: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    cancel: () => {
      stop(true);
    },
    pause: () => {
      stop(false);
    },
    done,
  };
};
