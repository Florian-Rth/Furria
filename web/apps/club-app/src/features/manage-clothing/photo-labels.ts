import type { KkBannerDeskLabels } from '@furria/ui/banner-desk-types';
import type { PictureCopy } from '@/features/pictures/picture-labels';
import { toDeskLabels } from '@/features/pictures/picture-labels';
import type { ClothingPhotoSide } from './requests';

const FRAME_ZOOM = 'Zoom';

const PHOTO_COPY: Record<ClothingPhotoSide, PictureCopy> = {
  front: {
    title: 'Foto vorne',
    guide: 'none',
    frame: {
      frame: 'Ausschnitt des Fotos vorne – ziehen zum Verschieben, Plus und Minus zum Zoomen',
      zoom: FRAME_ZOOM,
    },
    emptyNote: 'Kein Foto vorne.',
    removeLabel: 'Foto vorne entfernen',
  },
  back: {
    title: 'Foto hinten',
    guide: 'none',
    frame: {
      frame: 'Ausschnitt des Fotos hinten – ziehen zum Verschieben, Plus und Minus zum Zoomen',
      zoom: FRAME_ZOOM,
    },
    emptyNote: 'Kein Foto hinten.',
    removeLabel: 'Foto hinten entfernen',
  },
};

export const PHOTO_TITLES: Record<ClothingPhotoSide, string> = {
  front: PHOTO_COPY.front.title,
  back: PHOTO_COPY.back.title,
};

export const PHOTO_DESK_LABELS: Record<ClothingPhotoSide, KkBannerDeskLabels> = {
  front: toDeskLabels(PHOTO_COPY.front),
  back: toDeskLabels(PHOTO_COPY.back),
};
