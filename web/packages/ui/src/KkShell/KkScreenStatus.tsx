import Stack from '@mui/material/Stack';
import type { FC, PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';
import { useScreenStatusSlot } from './internal/logic/screen-status-context';

export const KkScreenStatus: FC<PropsWithChildren> = ({ children }) => {
  const { host } = useScreenStatusSlot();

  return host === null
    ? null
    : createPortal(
        <Stack direction="row" role="status" sx={{ alignItems: 'center' }}>
          {children}
        </Stack>,
        host,
      );
};
