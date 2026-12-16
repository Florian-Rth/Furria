import { KkBroomMark } from '@furria/ui/KkBroomMark';
import { kkTokens } from '@furria/ui/tokens';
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
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 1,
      color: 'text.secondary',
      minHeight: kkTokens.tapTarget,
      '&:hover, &:focus-visible': { color: 'text.primary' },
    }}
  >
    <KkBroomMark size={HOME_MARK_SIZE} />
    <Typography variant="body2" component="span">
      {PIN_HOME_LINK}
    </Typography>
  </Link>
);
