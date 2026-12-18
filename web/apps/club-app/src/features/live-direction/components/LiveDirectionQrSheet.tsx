import { KkButton } from '@furria/ui/KkButton';
import { KkLedgerPrintSheet } from '@furria/ui/KkLedgerPrintSheet';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { WEBSITE_HOST, websiteAddressOf } from '@/lib/publish-copy';
import { QR_CLUB_NAME, QR_LIVE_PATH, QR_PRINT_LABEL, QR_SHEET_TITLE } from '../live-direction-copy';

const LIVE_LINK = `https://${WEBSITE_HOST}${QR_LIVE_PATH}`;
const LIVE_ADDRESS = websiteAddressOf(QR_LIVE_PATH);

const print = (): void => {
  window.print();
};

export const LiveDirectionQrSheet: FC = () => (
  <Stack sx={{ gap: 2, minWidth: 0 }}>
    <KkLedgerPrintSheet
      value={LIVE_LINK}
      qrLabel={LIVE_ADDRESS}
      eyebrow={QR_CLUB_NAME}
      title={QR_SHEET_TITLE}
      caption={LIVE_ADDRESS}
    />
    <KkButton variant="contained" size="large" onClick={print}>
      {QR_PRINT_LABEL}
    </KkButton>
  </Stack>
);
