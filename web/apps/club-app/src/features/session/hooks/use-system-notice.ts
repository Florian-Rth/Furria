import type { KkSystemNotice } from '@furria/ui/KkNotice';
import { useDownloadNotice } from '@/features/gallery/download/use-download-notice';
import { useIsOnline } from '@/lib/use-is-online';
import { CONNECTION_LOST_DETAIL, CONNECTION_LOST_MESSAGE } from '../session-messages';

const CONNECTION_LOST_NOTICE: KkSystemNotice = {
  id: 'connection-lost',
  tone: 'error',
  icon: 'offline',
  message: CONNECTION_LOST_MESSAGE,
  detail: [CONNECTION_LOST_DETAIL],
};

export const useSystemNotice = (): KkSystemNotice | null => {
  const online = useIsOnline();
  const zipNotice = useDownloadNotice();

  if (!online) {
    return CONNECTION_LOST_NOTICE;
  }
  return zipNotice;
};
