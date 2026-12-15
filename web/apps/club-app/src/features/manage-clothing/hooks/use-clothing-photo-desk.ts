import type { KkBannerDeskActions } from '@furria/ui/banner-desk-types';
import type { KkCrop } from '@furria/ui/image-crop';
import { useKkNotice } from '@furria/ui/KkNotice';
import type { ChangeEvent } from 'react';
import { useState } from 'react';
import type { PictureBanner } from '@/features/pictures/picture-banner';
import { toPictureBanner } from '@/features/pictures/picture-banner';
import { toUploadFailureMessage } from '@/features/pictures/picture-labels';
import { useApiMutation } from '@/lib/api/api-mutation';
import type { PictureEditing } from '@/lib/api/schemas';
import { useDevelopingPicture } from '@/lib/media/use-developing-picture';
import { usePictureDesk } from '@/lib/media/use-picture-desk';
import type { DomainChange } from '@/lib/query/reads';
import { failureNoticeOf } from '../api';
import type { ClothingPhotoSide } from '../requests';
import { requestClothingPhotoCrop, requestClothingPhotoRemoval } from '../requests';

const PHOTO_CHANGES: readonly DomainChange[] = ['clothingCatalogue', 'media'];
const PHOTO_FAILURE = { failure: failureNoticeOf };

interface ClothingPhotoDeskOptions {
  clothingArticleId: number;
  side: ClothingPhotoSide;
  editing: PictureEditing | null;
  refresh: () => void;
}

export interface ClothingPhotoDesk {
  banner: PictureBanner;
  actions: KkBannerDeskActions;
  fileInputRef: (node: HTMLInputElement | null) => void;
  onFileChosen: (event: ChangeEvent<HTMLInputElement>) => void;
}

export const useClothingPhotoDesk = ({
  clothingArticleId,
  side,
  editing,
  refresh,
}: ClothingPhotoDeskOptions): ClothingPhotoDesk => {
  const raiseNotice = useKkNotice();
  const cropping = useApiMutation({
    request: (crop: KkCrop, accessToken) =>
      requestClothingPhotoCrop({ clothingArticleId, side, crop }, accessToken),
    changes: PHOTO_CHANGES,
    notice: PHOTO_FAILURE,
  });
  const removal = useApiMutation({
    request: (_input: undefined, accessToken) =>
      requestClothingPhotoRemoval({ clothingArticleId, side }, accessToken),
    changes: PHOTO_CHANGES,
    notice: PHOTO_FAILURE,
  });
  const [input, setInput] = useState<HTMLInputElement | null>(null);

  const announce = useDevelopingPicture({
    isDeveloping: editing?.state === 'processing',
    isStalled: editing?.isStalled ?? false,
    refresh,
    changes: PHOTO_CHANGES,
  });

  const desk = usePictureDesk({
    cutsBeforeUpload: false,
    send: (upload) =>
      upload({ kind: 'clothingArticle', id: clothingArticleId, side }).then(announce),
    saveCrop: (crop) => cropping.mutateAsync(crop).then(announce),
    onUploadFailed: (failure) => {
      raiseNotice({ tone: 'error', message: toUploadFailureMessage(failure) });
    },
  });
  const { state } = desk;

  const chooseFile = (): void => {
    input?.click();
  };

  return {
    banner: toPictureBanner(editing, state),
    actions: {
      onUpload: chooseFile,
      onRetry: state.kind === 'failed' ? desk.submit : chooseFile,
      onCrop: () => {
        if (editing?.uncroppedUrl != null) {
          desk.recrop(editing.uncroppedUrl, editing.crop);
        }
      },
      onCropDone: desk.submit,
      onCropCancel: desk.dismiss,
      onRemove: () => {
        const isLocalUpload = state.kind === 'uploading' || state.kind === 'failed';
        desk.dismiss();
        if (!isLocalUpload) {
          removal.mutate(undefined);
        }
      },
      onCropChange: desk.changeCrop,
    },
    fileInputRef: setInput,
    onFileChosen: (change) => {
      const file = change.target.files?.[0];
      change.target.value = '';
      if (file !== undefined) {
        desk.choose(file);
      }
    },
  };
};
