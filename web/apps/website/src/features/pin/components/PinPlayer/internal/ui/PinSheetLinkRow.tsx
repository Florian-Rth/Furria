import { KkBroomMark } from '@furria/ui/KkBroomMark';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from '@tanstack/react-router';
import type { FC } from 'react';

interface PinSheetLinkRowProps {
  label: string;
}

const MARK_SIZE = 24;

export const PinSheetLinkRow: FC<PinSheetLinkRowProps> = ({ label }) => (
  <ButtonBase
    component={RouterLink}
    to="/"
    sx={(theme) => ({
      width: '100%',
      minHeight: theme.spacing(9),
      px: 2,
      gap: 2,
      justifyContent: 'flex-start',
      borderRadius: theme.spacing(1.5),
      color: 'text.primary',
      '&:hover': { bgcolor: 'action.hover' },
      '&:focus-visible': {
        outline: `${theme.spacing(0.375)} solid var(--mui-palette-text-primary)`,
        outlineOffset: theme.spacing(0.25),
      },
    })}
  >
    <KkBroomMark size={MARK_SIZE} />
    <Typography variant="subtitle1" component="span" sx={{ flex: 1, textAlign: 'left' }}>
      {label}
    </Typography>
    <ArrowForwardIcon sx={{ color: 'text.secondary' }} />
  </ButtonBase>
);
