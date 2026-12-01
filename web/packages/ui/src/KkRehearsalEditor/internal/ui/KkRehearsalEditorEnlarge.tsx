import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import type { FC } from 'react';
import { rehearsalReach } from '../../../internal/rehearsal-paint';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

const badgeFill = `color-mix(in srgb, ${kkTokens.overlay.scrimInk} 55%, transparent)`;

interface KkRehearsalEditorEnlargeProps {
  label: string;
  onPress: () => void;
}

export const KkRehearsalEditorEnlarge: FC<KkRehearsalEditorEnlargeProps> = ({ label, onPress }) => (
  <ButtonBase
    aria-label={label}
    title={label}
    onClick={onPress}
    sx={[rehearsalReach, { position: 'absolute', inset: 0, zIndex: 3, borderRadius: 'inherit' }]}
  >
    <Box
      component="span"
      sx={(theme) => ({
        position: 'absolute',
        top: theme.spacing(1),
        right: theme.spacing(1),
        display: 'grid',
        placeItems: 'center',
        width: theme.spacing(4),
        height: theme.spacing(4),
        borderRadius: `${kkTokens.radius.pill}px`,
        backgroundColor: badgeFill,
        color: kkTokens.overlay.onPhotoText,
      })}
    >
      <KkIcon name="swap" size="small" />
    </Box>
  </ButtonBase>
);
