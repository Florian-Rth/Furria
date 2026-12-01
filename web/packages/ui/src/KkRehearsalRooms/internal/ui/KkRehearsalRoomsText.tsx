import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { KkChip } from '../../../KkChip';
import { KkEyebrow } from '../../../KkEyebrow';
import { kkTokens } from '../../../tokens';
import { ROOM_NAME_ATTRIBUTE } from '../room-paint';
import type { RoomMarkSize } from './KkRehearsalRoomsMark';

const BULLET_SIDE = 6;
const NAME_VARIANTS: Record<RoomMarkSize, 'h2' | 'h3'> = { large: 'h2', small: 'h3' };
const nameMark = { [ROOM_NAME_ATTRIBUTE]: true };

interface KkRehearsalRoomsTextProps {
  size: RoomMarkSize;
  eyebrow: string;
  badge?: string;
  name: string;
  fact?: string;
  marked?: boolean;
}

export const KkRehearsalRoomsText: FC<KkRehearsalRoomsTextProps> = ({
  size,
  eyebrow,
  badge,
  name,
  fact,
  marked = false,
}) => {
  const badgeChip =
    badge === undefined ? null : (
      <KkChip tone="blue" size="small" sx={{ verticalAlign: 'middle' }}>
        {badge}
      </KkChip>
    );
  const bullet = marked ? (
    <Box
      component="span"
      aria-hidden
      sx={{
        flexShrink: 0,
        width: BULLET_SIDE,
        height: BULLET_SIDE,
        borderRadius: '1.5px',
        backgroundColor: 'warning.main',
      }}
    />
  ) : null;
  const factLine =
    fact === undefined ? null : (
      <Stack component="span" direction="row" sx={{ alignItems: 'center', gap: 0.75, minWidth: 0 }}>
        {bullet}
        <Typography
          component="span"
          variant="caption"
          noWrap
          sx={{ fontWeight: 700, color: 'text.secondary', minWidth: 0 }}
        >
          {fact}
        </Typography>
      </Stack>
    );

  return (
    <Stack component="span" sx={{ flexGrow: 1, minWidth: 0, gap: 0.25 }}>
      <Box component="span" sx={{ display: 'block', minWidth: 0 }}>
        <KkEyebrow tone="muted" sx={{ display: 'inline', mr: 1 }}>
          {eyebrow}
        </KkEyebrow>
        {badgeChip}
      </Box>
      <Typography
        component="span"
        variant={NAME_VARIANTS[size]}
        noWrap
        {...nameMark}
        sx={{
          letterSpacing: kkTokens.type.tracking.display,
          textTransform: 'uppercase',
          minWidth: 0,
        }}
      >
        {name}
      </Typography>
      {factLine}
    </Stack>
  );
};
