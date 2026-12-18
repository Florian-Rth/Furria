import { kkTokens } from '@furria/ui/tokens';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import type { FC, ReactNode } from 'react';
import { PIN_END_COPY } from '../../../../pin-sheet-copy';
import { useFilmEnd } from '../logic/use-film-end';

const DOCK = 'calc(var(--pin-dock-h, 0) * 1px)';
const TOP = 'calc(var(--pin-top-h, 0) * 1px)';
const STAGE_SHARE = 0.38;
const SHORT_STAGE_SHARE = 0.3;
const SHORT = '@media (max-height: 699.98px)';

interface PinEndCardProps {
  specs: ReactNode;
  home: ReactNode;
  replay?: boolean;
}

export const PinEndCard: FC<PinEndCardProps> = ({ specs, home, replay = true }) => {
  const end = useFilmEnd();
  const shown = end.shown ? 'true' : 'false';
  const replayButton = replay ? (
    <Button
      variant="outlined"
      color="inherit"
      onClick={end.onReplay}
      sx={(theme) => ({
        minHeight: theme.spacing(8),
        borderRadius: `${kkTokens.radius.pill}px`,
        typography: 'h3',
        borderColor: 'text.secondary',
      })}
    >
      {PIN_END_COPY.replay}
    </Button>
  ) : null;

  return (
    <Stack
      data-end-shown={shown}
      aria-hidden={!end.shown}
      sx={(theme) => ({
        position: 'absolute',
        left: 0,
        right: 0,
        top: `calc(${TOP} + (100% - ${TOP} - ${DOCK}) * ${STAGE_SHARE})`,
        bottom: DOCK,
        alignItems: 'center',
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        maskImage: `linear-gradient(to bottom, transparent, black ${theme.spacing(5)}, black calc(100% - ${theme.spacing(5)}), transparent)`,
        opacity: 0,
        visibility: 'hidden',
        transition: 'opacity 0.6s ease, visibility 0s linear 0.6s',
        '@keyframes pin-end-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        '&[data-end-shown="true"]': {
          opacity: 1,
          visibility: 'visible',
          pointerEvents: 'auto',
          transition: 'none',
          animation: 'pin-end-in 0.8s ease 0.3s both',
        },
        [SHORT]: { top: `calc(${TOP} + (100% - ${TOP} - ${DOCK}) * ${SHORT_STAGE_SHARE})` },
        [theme.breakpoints.up('md')]: { px: 4 },
      })}
    >
      <Stack
        sx={(theme) => ({
          width: '100%',
          maxWidth: theme.spacing(70),
          px: 2,
          pt: 4,
          pb: 8,
          gap: 2,
        })}
      >
        {replayButton}
        {home}
        {specs}
      </Stack>
    </Stack>
  );
};
