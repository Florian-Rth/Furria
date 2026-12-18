import { KkHelp } from '@furria/ui/KkHelp';
import type { FC } from 'react';
import { ScreenHelp } from '@/features/help/components/ScreenHelp';
import { QR_HELP_COPY } from '../live-direction-help-copy';

export const LiveDirectionQrHelp: FC = () => (
  <ScreenHelp>
    <KkHelp.Hint>
      <KkHelp.Title>{QR_HELP_COPY.sheet.title}</KkHelp.Title>
      <KkHelp.Text>{QR_HELP_COPY.sheet.text}</KkHelp.Text>
      <KkHelp.Text>{QR_HELP_COPY.sheet.print}</KkHelp.Text>
    </KkHelp.Hint>
  </ScreenHelp>
);
