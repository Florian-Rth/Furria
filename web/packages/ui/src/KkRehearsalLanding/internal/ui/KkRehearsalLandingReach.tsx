import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import type { CSSObject, Theme } from '@mui/material/styles';
import type { FC, PropsWithChildren } from 'react';
import { rehearsalReach } from '../../../internal/rehearsal-paint';
import { kkTokens } from '../../../tokens';
import { FIGURE_INSET, FOOT_HEIGHT } from '../landing-frame';

const figureArea = (theme: Theme): CSSObject => ({
  position: 'absolute',
  top: theme.spacing(FIGURE_INSET),
  left: theme.spacing(FIGURE_INSET),
  right: theme.spacing(FIGURE_INSET),
  bottom: theme.spacing(FOOT_HEIGHT),
  display: 'block',
  borderRadius: `${kkTokens.radius.base / 2}px`,
  containerType: 'size',
});

interface KkRehearsalLandingReachProps extends PropsWithChildren {
  label: string;
  onSelect: (() => void) | null;
}

export const KkRehearsalLandingReach: FC<KkRehearsalLandingReachProps> = ({
  label,
  onSelect,
  children,
}) => {
  if (onSelect === null) {
    return (
      <Box role="img" aria-label={label} sx={figureArea}>
        {children}
      </Box>
    );
  }

  return (
    <ButtonBase aria-label={label} onClick={onSelect} sx={[rehearsalReach, figureArea]}>
      {children}
    </ButtonBase>
  );
};
