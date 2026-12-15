import { useKkNotice } from '@furria/ui/KkNotice';
import type { ChangeEvent } from 'react';
import { useState } from 'react';
import type { PrintLogoKind } from '@/features/clothing/print-schemas';
import { toUploadFailureMessage } from '@/features/pictures/picture-labels';
import { startUpload } from '@/lib/media/start-upload';
import { useRefreshAfter } from '@/lib/query/use-refresh-after';
import { LOGO_ADDED_NOTICE } from '../print-copy';
import { logoFileKindOf, logoFileRejectionOf, logoNameOf } from '../print-logo-file';
import type { CreatedPrintLogo } from '../print-schemas';

export interface PrintLogoDraft {
  name: string;
  kind: PrintLogoKind;
  svgMarkup: string | null;
}

export interface PrintLogoUploadTarget {
  create: (draft: PrintLogoDraft) => Promise<CreatedPrintLogo>;
  discard: (printLogoId: number) => Promise<void>;
  onAdded?: (printLogoId: number) => void;
}

export interface PrintLogoUpload {
  name: string;
  setName: (name: string) => void;
  rejection: string | null;
  uploading: boolean;
  chooseFile: () => void;
  fileInputRef: (node: HTMLInputElement | null) => void;
  onFileChosen: (event: ChangeEvent<HTMLInputElement>) => void;
}

export const usePrintLogoUpload = (target: PrintLogoUploadTarget): PrintLogoUpload => {
  const raiseNotice = useKkNotice();
  const refreshAfter = useRefreshAfter();
  const [name, setName] = useState('');
  const [rejection, setRejection] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState<HTMLInputElement | null>(null);

  const added = (printLogoId: number): void => {
    raiseNotice({ tone: 'success', message: LOGO_ADDED_NOTICE });
    target.onAdded?.(printLogoId);
  };

  const sendRaster = async (file: File, logoName: string): Promise<void> => {
    const created = await target.create({ name: logoName, kind: 'raster', svgMarkup: null });
    const outcome = await startUpload({
      file,
      owner: { kind: 'printLogo', id: created.printLogoId },
    }).done;

    if (outcome.kind === 'failed') {
      raiseNotice({ tone: 'error', message: toUploadFailureMessage(outcome.failure) });
      await target.discard(created.printLogoId).catch(() => undefined);
      return;
    }
    added(created.printLogoId);
    await refreshAfter(['clothingPersonalisation', 'media']);
  };

  const sendVector = async (file: File, logoName: string): Promise<void> => {
    const svgMarkup = await file.text();
    const created = await target.create({ name: logoName, kind: 'vector', svgMarkup });
    added(created.printLogoId);
  };

  const send = (file: File): void => {
    const refusal = logoFileRejectionOf(file);
    setRejection(refusal);
    if (refusal !== null) {
      return;
    }

    const logoName = logoNameOf(name, file);
    const deliver = logoFileKindOf(file) === 'vector' ? sendVector : sendRaster;
    setSending(true);
    void deliver(file, logoName)
      .then(() => {
        setName('');
      })
      .catch(() => undefined)
      .finally(() => {
        setSending(false);
      });
  };

  return {
    name,
    setName,
    rejection,
    uploading: sending,
    chooseFile: () => {
      input?.click();
    },
    fileInputRef: setInput,
    onFileChosen: (event) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (file !== undefined) {
        send(file);
      }
    },
  };
};
