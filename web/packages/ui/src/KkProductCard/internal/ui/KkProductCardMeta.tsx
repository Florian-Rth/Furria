import Typography from '@mui/material/Typography';
import type { FC, PropsWithChildren } from 'react';

export const KkProductCardMeta: FC<PropsWithChildren> = ({ children }) => (
  <Typography
    component="span"
    variant="caption"
    noWrap
    sx={{ display: 'block', color: 'text.secondary', minWidth: 0 }}
  >
    {children}
  </Typography>
);
