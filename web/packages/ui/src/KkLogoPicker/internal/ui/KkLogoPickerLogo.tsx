import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkImageSource } from '../../../image-source';
import { KkIconButton } from '../../../KkIconButton';
import { KkPhoto } from '../../../KkPhoto';
import { logoFacePaint, logoRemovePaint, logoTilePaint } from '../logo-tile-paint';

const CAPTION_PAINT = {
  width: '100%',
  textAlign: 'center',
  fontWeight: 700,
  lineHeight: 1.2,
  overflowWrap: 'anywhere',
} as const;

interface KkLogoPickerLogoRemoval {
  label: string;
  onRemove: () => void;
}

interface KkLogoPickerLogoProps {
  label: string;
  image: KkImageSource | null;
  selected: boolean;
  pendingLabel?: string | null;
  remove?: KkLogoPickerLogoRemoval | null;
  onSelect: () => void;
}

export const KkLogoPickerLogo: FC<KkLogoPickerLogoProps> = ({
  label,
  image,
  selected,
  pendingLabel = null,
  remove = null,
  onSelect,
}) => {
  const pending = pendingLabel !== null;
  const caption = pending ? pendingLabel : label;
  const accessibleName = pending ? `${label}, ${pendingLabel}` : label;

  const tile = (
    <ButtonBase
      aria-pressed={selected}
      aria-label={accessibleName}
      disabled={pending}
      onClick={onSelect}
      data-kk-logo-pick
      sx={logoTilePaint}
    >
      <Box component="span" data-kk-logo-face sx={logoFacePaint}>
        <KkPhoto alt="" image={image} aspectRatio="1 / 1" fit="contain" fill />
      </Box>
      <Typography component="span" variant="caption" sx={CAPTION_PAINT}>
        {caption}
      </Typography>
    </ButtonBase>
  );

  if (remove === null) {
    return tile;
  }

  return (
    <Box data-kk-logo-pick-removable sx={{ position: 'relative' }}>
      {tile}
      <KkIconButton
        label={remove.label}
        icon="close"
        size="small"
        onClick={remove.onRemove}
        sx={logoRemovePaint}
      />
    </Box>
  );
};
