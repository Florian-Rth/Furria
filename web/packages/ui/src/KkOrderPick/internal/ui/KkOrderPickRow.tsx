import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { kkTokens } from '../../../tokens';

const ROW_HEIGHT = 50;
const CIRCLE_SIDE = 30;

interface KkOrderPickRowProps {
  label: string;
  position: number | null;
  positionLabel?: string;
  onToggle: () => void;
}

export const KkOrderPickRow: FC<KkOrderPickRowProps> = ({
  label,
  position,
  positionLabel,
  onToggle,
}) => {
  const picked = position !== null;
  const circleText = picked ? String(position) : '';
  const trailing =
    positionLabel === undefined ? null : (
      <Typography
        component="span"
        variant="caption"
        sx={{ flexShrink: 0, fontWeight: 700, fontStyle: 'normal', color: 'text.secondary' }}
      >
        {positionLabel}
      </Typography>
    );

  return (
    <Box component="li" sx={{ minWidth: 0 }}>
      <Stack
        component="button"
        type="button"
        direction="row"
        aria-pressed={picked}
        onClick={onToggle}
        sx={(theme) => ({
          width: '100%',
          minHeight: ROW_HEIGHT,
          alignItems: 'center',
          gap: 1.5,
          m: 0,
          px: 1.75,
          appearance: 'none',
          cursor: 'pointer',
          textAlign: 'left',
          color: 'text.primary',
          backgroundColor: 'transparent',
          borderWidth: 0,
          ...focusRing(theme),
        })}
      >
        <Box
          component="span"
          aria-hidden
          sx={{
            display: 'grid',
            placeItems: 'center',
            flex: `0 0 ${CIRCLE_SIDE}px`,
            height: CIRCLE_SIDE,
            boxSizing: 'border-box',
            borderRadius: '50%',
            borderWidth: kkTokens.line.hair,
            borderStyle: 'solid',
            borderColor: picked ? 'text.primary' : 'divider',
            backgroundColor: picked ? 'text.primary' : 'transparent',
            color: 'background.paper',
            typography: 'subtitle2',
            fontFamily: kkTokens.font.display,
            fontWeight: kkTokens.font.displayWeight,
            transition: kkTokens.motion.press,
          }}
        >
          {circleText}
        </Box>
        <Typography
          component="span"
          variant="subtitle2"
          noWrap
          sx={{ flexGrow: 1, minWidth: 0, fontWeight: 800 }}
        >
          {label}
        </Typography>
        {trailing}
      </Stack>
    </Box>
  );
};
