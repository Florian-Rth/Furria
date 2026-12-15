import { useKkNotice } from '@furria/ui/KkNotice';
import type { ChangeEvent } from 'react';
import { useState } from 'react';
import { toUploadFailureMessage } from '@/features/pictures/picture-labels';
import { withFreshAccessToken } from '@/lib/api/session/session-store';
import { startUpload } from '@/lib/media/start-upload';
import { useRefreshAfter } from '@/lib/query/use-refresh-after';
import {
  useGroupPrintLogoCreation,
  useGroupPrintLogoHiding,
  useGroupPrintLogosQuery,
} from '../print-api';
import { LOGO_ADDED_NOTICE } from '../print-copy';
import { logoFileKindOf, logoFileRejectionOf, logoNameOf } from '../print-logo-file';
import { requestGroupPrintLogoHiding } from '../print-requests';
import type { PrintLogo } from '../print-schemas';

export interface GroupPrintLogos {
  logos: readonly PrintLogo[] | null;
  error: Error | null;
  retrying: boolean;
  retry: () => void;
  name: string;
  setName: (name: string) => void;
  rejection: string | null;
  uploading: boolean;
  chooseFile: () => void;
  fileInputRef: (node: HTMLInputElement | null) => void;
  onFileChosen: (event: ChangeEvent<HTMLInputElement>) => void;
  hidingId: number | null;
  hide: (printLogoId: number) => void;
}

export const useGroupPrintLogos = (groupId: number): GroupPrintLogos => {
  const raiseNotice = useKkNotice();
  const refreshAfter = useRefreshAfter();
  const query = useGroupPrintLogosQuery(groupId, true);
  const creation = useGroupPrintLogoCreation();
  const hiding = useGroupPrintLogoHiding();
  const [name, setName] = useState('');
  const [rejection, setRejection] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState<HTMLInputElement | null>(null);

  const sendRaster = async (file: File, logoName: string): Promise<void> => {
    const created = await creation.mutateAsync({
      groupId,
      name: logoName,
      kind: 'raster',
      svgMarkup: null,
    });
    const outcome = await startUpload({
      file,
      owner: { kind: 'printLogo', id: created.printLogoId },
    }).done;

    if (outcome.kind === 'failed') {
      raiseNotice({ tone: 'error', message: toUploadFailureMessage(outcome.failure) });
      await withFreshAccessToken((accessToken) =>
        requestGroupPrintLogoHiding({ groupId, printLogoId: created.printLogoId }, accessToken),
      ).catch(() => undefined);
      return;
    }
    raiseNotice({ tone: 'success', message: LOGO_ADDED_NOTICE });
    await refreshAfter(['clothingPersonalisation', 'media']);
  };

  const sendVector = async (file: File, logoName: string): Promise<void> => {
    const svgMarkup = await file.text();
    await creation.mutateAsync({ groupId, name: logoName, kind: 'vector', svgMarkup });
    raiseNotice({ tone: 'success', message: LOGO_ADDED_NOTICE });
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
    logos: query.data?.logos ?? null,
    error: query.error,
    retrying: query.isFetching,
    retry: () => {
      void query.refetch();
    },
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
    hidingId: hiding.isPending ? (hiding.variables?.printLogoId ?? null) : null,
    hide: (printLogoId) => {
      hiding.mutate({ groupId, printLogoId });
    },
  };
};
