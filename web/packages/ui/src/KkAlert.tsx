import Alert from '@mui/material/Alert';
import type { FC, PropsWithChildren } from 'react';
import type { KkSx } from './kk-sx';

type KkAlertSeverity = 'error' | 'warning' | 'success' | 'info';

const CLOSE_LABEL = 'Schließen';

interface KkAlertProps extends PropsWithChildren {
  severity?: KkAlertSeverity;
  onClose?: () => void;
  sx?: KkSx;
}

export const KkAlert: FC<KkAlertProps> = ({ severity = 'error', onClose, sx, children }) => (
  <Alert
    severity={severity}
    role="alert"
    data-kk-alert
    onClose={onClose}
    closeText={CLOSE_LABEL}
    sx={sx}
  >
    {children}
  </Alert>
);
