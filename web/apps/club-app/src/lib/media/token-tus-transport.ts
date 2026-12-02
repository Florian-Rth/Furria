import { Upload } from 'tus-js-client';
import { apiUrlOf } from '@/lib/api/api-fetch';
import type { UploadTransport } from './media-upload';
import {
  failureStatusOf,
  isSameMetadata,
  shouldRetryTus,
  TUS_CHUNK_BYTES,
  TUS_RETRY_DELAYS_MS,
} from './tus-options';
import type { TusStallGuard } from './tus-stall-guard';
import { guardTusUpload } from './tus-stall-guard';

export interface TokenUploads {
  path: string;
  header: string;
}

export const tokenTusTransport =
  ({ path, header }: TokenUploads, token: string): UploadTransport =>
  (file, metadata, events) => {
    let isStopped = false;
    let guard: TusStallGuard | null = null;
    const upload = new Upload(file, {
      endpoint: apiUrlOf(path),
      chunkSize: TUS_CHUNK_BYTES,
      retryDelays: TUS_RETRY_DELAYS_MS,
      onShouldRetry: shouldRetryTus,
      metadata,
      headers: { [header]: token },
      removeFingerprintOnSuccess: true,
      onProgress: (sent, total) => {
        guard?.progressed(sent, total);
        events.onProgress(sent, total);
      },
      onSuccess: () => {
        guard?.stop();
        events.onSuccess(null);
      },
      onError: (error) => {
        guard?.stop();
        events.onError(failureStatusOf(error));
      },
    });
    void upload
      .findPreviousUploads()
      .then((previous) => {
        const resumable = previous.find((candidate) =>
          isSameMetadata(candidate.metadata, metadata),
        );
        if (resumable !== undefined) {
          upload.resumeFromPreviousUpload(resumable);
        }
        if (!isStopped) {
          guard = guardTusUpload(upload, events.onWaiting);
          upload.start();
        }
      })
      .catch(() => {
        events.onError(null);
      });

    return {
      stop: (discard) => {
        isStopped = true;
        guard?.stop();
        void upload.abort(discard);
      },
    };
  };
