import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';
import { logoFacePaint, logoTilePaint } from '../logo-tile-paint';

const CAPTION_PAINT = {
  width: '100%',
  textAlign: 'center',
  fontWeight: 700,
  lineHeight: 1.2,
  overflowWrap: 'anywhere',
} as const;
const ADD_FACE_PAINT = { borderStyle: 'dashed', backgroundColor: 'transparent' } as const;

interface KkLogoPickerAddProps {
  label: string;
  busyLabel: string;
  busy: boolean;
  onSelect: () => void;
}

export const KkLogoPickerAdd: FC<KkLogoPickerAddProps> = ({ label, busyLabel, busy, onSelect }) => {
  const caption = busy ? busyLabel : label;

  return (
    <ButtonBase
      aria-label={caption}
      aria-busy={busy}
      disabled={busy}
      onClick={onSelect}
      data-kk-logo-add
      sx={logoTilePaint}
    >
      <Box component="span" data-kk-logo-face sx={[logoFacePaint, ADD_FACE_PAINT]}>
        <KkIcon name="upload" />
      </Box>
      <Typography component="span" variant="caption" sx={CAPTION_PAINT}>
        {caption}
      </Typography>
    </ButtonBase>
  );
};
