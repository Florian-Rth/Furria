import { KkBroomMark } from '@furria/ui/KkBroomMark';
import { kkTokens } from '@furria/ui/tokens';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from '@tanstack/react-router';
import type { FC } from 'react';
import { PIN_HOME_LINK } from '../../../../pin-content';

const HOME_MARK_SIZE = 22;

export const PinHomeLink: FC = () => (
  <Link
    component={RouterLink}
    to="/"
    underline="none"
    sx={(theme) => ({
      display: 'inline-flex',
      alignItems: 'center',
      gap: 1.5,
      color: 'text.primary',
      minHeight: `max(${kkTokens.tapTarget}, ${theme.spacing(7)})`,
      '&:focus-visible': {
        outline: `${theme.spacing(0.375)} solid var(--mui-palette-text-primary)`,
        outlineOffset: theme.spacing(0.25),
      },
    })}
  >
    <KkBroomMark size={HOME_MARK_SIZE} />
    <Typography variant="subtitle1" component="span">
      {PIN_HOME_LINK}
    </Typography>
    <ArrowForwardIcon sx={{ color: 'text.secondary' }} />
  </Link>
);
