import type { KkScreenActions } from '@furria/ui/screen-declaration';
import { useNavigate } from '@tanstack/react-router';
import { QR_TITLE } from '../live-direction-copy';

const QR_PATH = '/live-direction/qr-code';

export const useQrAction = (): KkScreenActions => {
  const navigate = useNavigate();

  const openQr = (): void => {
    void navigate({ to: QR_PATH });
  };

  return [{ id: 'qr-code', label: QR_TITLE, icon: 'qr', link: { to: QR_PATH }, onSelect: openQr }];
};
