import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC } from 'react';
import { focusRing } from '../../../internal/focus-ring';
import { KkIcon } from '../../../KkIcon';
import { kkTokens } from '../../../tokens';
import { deskRulePaint } from '../live-desk-paint';

const foldPaint = (theme: Theme): CSSObject => ({
  ...deskRulePaint(theme),
  width: '100%',
  justifyContent: 'flex-start',
  gap: 1,
  minHeight: '2.5rem',
  px: 1.75,
  borderBottomWidth: kkTokens.line.hair,
  typography: 'caption',
  fontWeight: 700,
  color: 'text.secondary',
  textAlign: 'left',
  ...focusRing(theme),
  '@media (hover: hover)': { '&:hover': { color: 'text.primary' } },
});

const chevronPaintOf = (open: boolean): CSSObject => ({
  alignItems: 'center',
  transform: open ? 'rotate(90deg)' : 'none',
  transition: kkTokens.motion.press,
});

interface KkLiveDeskFoldProps {
  label: string;
  open: boolean;
  controls: string;
  onToggle: () => void;
}

export const KkLiveDeskFold: FC<KkLiveDeskFoldProps> = ({ label, open, controls, onToggle }) => (
  <ButtonBase
    onClick={onToggle}
    aria-expanded={open}
    aria-controls={controls}
    data-kk-live-fold
    sx={foldPaint}
  >
    <Stack component="span" sx={chevronPaintOf(open)}>
      <KkIcon name="chevron" size="small" />
    </Stack>
    <span>{label}</span>
  </ButtonBase>
);
