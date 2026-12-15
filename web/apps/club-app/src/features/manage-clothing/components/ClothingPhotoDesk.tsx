import { KkBannerDesk } from '@furria/ui/KkBannerDesk';
import { KkText } from '@furria/ui/KkText';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { PICTURE_ACCEPT } from '@/features/pictures/picture-target';
import type { PictureEditing } from '@/lib/api/schemas';
import { useClothingPhotoDesk } from '../hooks/use-clothing-photo-desk';
import { PHOTO_DESK_LABELS, PHOTO_TITLES } from '../photo-labels';
import type { ClothingPhotoSide } from '../requests';

const SQUARE = 1;

interface ClothingPhotoDeskProps {
  clothingArticleId: number;
  side: ClothingPhotoSide;
  editing: PictureEditing | null;
  alt: string;
  refresh: () => void;
}

export const ClothingPhotoDesk: FC<ClothingPhotoDeskProps> = ({
  clothingArticleId,
  side,
  editing,
  alt,
  refresh,
}) => {
  const desk = useClothingPhotoDesk({ clothingArticleId, side, editing, refresh });
  const { banner } = desk;
  const deskId = `clothing-photo-${side}`;

  return (
    <Stack sx={{ gap: 0.75, minWidth: 0 }}>
      <KkText variant="caption" tone="secondary">
        {PHOTO_TITLES[side]}
      </KkText>
      <KkBannerDesk
        id={deskId}
        aspect={SQUARE}
        guide="none"
        state={banner.state}
        source={banner.source}
        uncroppedSource={banner.uncroppedSource}
        crop={banner.crop}
        progress={banner.progress}
        alt={alt}
        readOnly={false}
        labels={PHOTO_DESK_LABELS[side]}
        actions={desk.actions}
      />
      <Box
        component="input"
        type="file"
        accept={PICTURE_ACCEPT}
        ref={desk.fileInputRef}
        onChange={desk.onFileChosen}
        hidden
      />
    </Stack>
  );
};
