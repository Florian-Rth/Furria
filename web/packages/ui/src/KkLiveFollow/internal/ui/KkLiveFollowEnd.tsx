import Box from '@mui/material/Box';
import type { CSSObject, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { motion } from 'motion/react';
import type { FC } from 'react';
import { kkMotion } from '../../../kk-motion';
import { kkTokens } from '../../../tokens';
import { RAIL_CENTER, railFill, TEXT_INSET } from '../live-follow-paint';

const DASH = '1rem';

const ROW: CSSObject = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  minHeight: '2.75rem',
  pl: TEXT_INSET,
};

const dashPaint = (theme: Theme): CSSObject => ({
  position: 'absolute',
  left: `calc(${RAIL_CENTER} - ${DASH} / 2)`,
  width: DASH,
  height: '3px',
  borderRadius: `${kkTokens.radius.bar}px`,
  ...railFill(theme),
});

const LABEL: CSSObject = { ...kkTokens.eyebrow, color: 'text.disabled' };

interface KkLiveFollowEndProps {
  label: string;
}

export const KkLiveFollowEnd: FC<KkLiveFollowEndProps> = ({ label }) => (
  <motion.li layout="position" transition={kkMotion.layoutGlide} data-kk-live-follow-end>
    <Box sx={ROW}>
      <Box component="span" aria-hidden sx={dashPaint} />
      <Typography variant="overline" component="span" sx={LABEL}>
        {label}
      </Typography>
    </Box>
  </motion.li>
);
