import Stack from '@mui/material/Stack';
import type { CSSObject } from '@mui/material/styles';
import type { FC } from 'react';
import { KkIcon } from '../../../KkIcon';

const ITEM: CSSObject = {
  alignItems: 'center',
  gap: 0.5,
  minWidth: 0,
  typography: 'caption',
  fontWeight: 800,
  color: 'inherit',
  opacity: 0.8,
};

const MARK: CSSObject = { width: '0.875rem', height: '0.875rem' };

interface KkLiveFollowDockItemProps {
  title: string;
  status: string;
  done: boolean;
}

export const KkLiveFollowDockItem: FC<KkLiveFollowDockItemProps> = ({ title, status, done }) => {
  const mark = done ? <KkIcon name="check" size="small" sx={MARK} /> : null;
  const text = status === '' ? title : `${title} · ${status}`;

  return (
    <Stack component="li" direction="row" sx={ITEM}>
      {text}
      {mark}
    </Stack>
  );
};
