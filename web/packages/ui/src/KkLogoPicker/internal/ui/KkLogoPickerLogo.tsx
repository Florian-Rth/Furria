import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import type { KkImageSource } from '../../../image-source';
import { KkPhoto } from '../../../KkPhoto';
import { logoFacePaint, logoTilePaint } from '../logo-tile-paint';

const CAPTION_PAINT = {
  width: '100%',
  textAlign: 'center',
  fontWeight: 700,
  lineHeight: 1.2,
  overflowWrap: 'anywhere',
} as const;

interface KkLogoPickerLogoProps {
  label: string;
  image: KkImageSource | null;
  selected: boolean;
  pendingLabel?: string | null;
  onSelect: () => void;
}

export const KkLogoPickerLogo: FC<KkLogoPickerLogoProps> = ({
  label,
  image,
  selected,
  pendingLabel = null,
  onSelect,
}) => {
  const pending = pendingLabel !== null;
  const caption = pending ? pendingLabel : label;
  const accessibleName = pending ? `${label}, ${pendingLabel}` : label;

  return (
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
};
