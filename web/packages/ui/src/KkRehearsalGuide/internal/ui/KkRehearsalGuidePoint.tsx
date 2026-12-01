import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';
import type { KkIconName } from '../../../KkIcon';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';

const ICON_SIDE = 36;

interface KkRehearsalGuidePointProps extends PropsWithChildren {
  icon: KkIconName;
  title: string;
}

export const KkRehearsalGuidePoint: FC<KkRehearsalGuidePointProps> = ({
  icon,
  title,
  children,
}) => (
  <Stack component="li" direction="row" sx={{ gap: 1.5, alignItems: 'flex-start', minWidth: 0 }}>
    <Box
      component="span"
      aria-hidden
      sx={{
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
        width: ICON_SIDE,
        height: ICON_SIDE,
        borderRadius: '10px',
        backgroundColor: 'background.default',
        borderWidth: kkTokens.line.hair,
        borderStyle: 'solid',
        borderColor: 'divider',
        color: 'text.primary',
      }}
    >
      <KkIcon name={icon} size="small" />
    </Box>
    <Stack sx={{ gap: 0.125, minWidth: 0 }}>
      <Typography component="span" variant="subtitle2" sx={{ fontWeight: 800 }}>
        {title}
      </Typography>
      <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
        {children}
      </Typography>
    </Stack>
  </Stack>
);
