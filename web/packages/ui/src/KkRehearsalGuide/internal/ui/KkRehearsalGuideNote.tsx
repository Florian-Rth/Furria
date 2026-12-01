import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';
import { KkChip } from '../../../KkChip';
import { kkTokens } from '../../../tokens';

interface KkRehearsalGuideNoteProps extends PropsWithChildren {
  badge: string;
}

export const KkRehearsalGuideNote: FC<KkRehearsalGuideNoteProps> = ({ badge, children }) => (
  <Stack
    direction="row"
    sx={{
      gap: 1.25,
      alignItems: 'flex-start',
      px: 1.5,
      py: 1.25,
      borderRadius: '12px',
      backgroundColor: 'background.default',
      borderWidth: kkTokens.line.hair,
      borderStyle: 'solid',
      borderColor: 'divider',
    }}
  >
    <KkChip tone="blue" size="small" sx={{ flexShrink: 0 }}>
      {badge}
    </KkChip>
    <Typography component="span" variant="body2" sx={{ fontWeight: 600, color: 'text.secondary' }}>
      {children}
    </Typography>
  </Stack>
);
