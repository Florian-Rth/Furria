import { kkTokens } from '@furria/ui/tokens';
import ExpandMoreOutlinedIcon from '@mui/icons-material/ExpandMoreOutlined';
import ButtonBase from '@mui/material/ButtonBase';
import Collapse from '@mui/material/Collapse';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { FC } from 'react';
import { useState } from 'react';
import { DONE_LEAD, toActCount, toNumberRange } from '@/features/live/live-copy';
import type { LiveActView } from '@/features/live/live-view';
import { LiveActMark } from './LiveActMark';
import { LiveActNumber } from './LiveActNumber';
import { LiveActRow } from './LiveActRow';

const FLIPPED = 'rotate(180deg)';
const UPRIGHT = 'none';

interface LiveDoneFoldProps {
  done: readonly LiveActView[];
  first: LiveActView;
  last: LiveActView;
}

export const LiveDoneFold: FC<LiveDoneFoldProps> = ({ done, first, last }) => {
  const [open, setOpen] = useState(false);
  const range = toNumberRange(first.number, last.number);
  const count = toActCount(done.length);
  const chevronTurn = open ? FLIPPED : UPRIGHT;
  const rows = done.map((act) => <LiveActRow key={act.key} act={act} />);

  const toggle = (): void => {
    setOpen((was) => !was);
  };

  return (
    <Stack component="li" sx={{ minWidth: 0 }}>
      <ButtonBase
        onClick={toggle}
        aria-expanded={open}
        sx={{ justifyContent: 'stretch', textAlign: 'left', py: 1.5, pl: 2, pr: 1.5 }}
      >
        <Stack direction="row" sx={{ flex: 1, alignItems: 'center', gap: 1.25, minWidth: 0 }}>
          <LiveActMark done />
          <LiveActNumber number={range} />
          <Typography
            variant="subtitle2"
            component="span"
            sx={{ flex: 1, color: 'text.secondary' }}
          >
            {DONE_LEAD} {count}
          </Typography>
          <ExpandMoreOutlinedIcon
            sx={{
              color: 'text.secondary',
              transform: chevronTurn,
              transition: kkTokens.motion.bar,
            }}
          />
        </Stack>
      </ButtonBase>
      <Collapse in={open} unmountOnExit>
        <Stack component="ol" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {rows}
        </Stack>
      </Collapse>
    </Stack>
  );
};
