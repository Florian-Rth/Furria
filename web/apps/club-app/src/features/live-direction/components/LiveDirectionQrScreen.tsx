import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { LIVE_DIRECTION_ORIGIN } from '@/features/session/app-sections';
import { QR_TITLE } from '../live-direction-copy';
import { LiveDirectionQrHelp } from './LiveDirectionQrHelp';
import { LiveDirectionQrSheet } from './LiveDirectionQrSheet';

const HELP = toScreenHelp(<LiveDirectionQrHelp />);

export const LiveDirectionQrScreen: FC = () => (
  <KkScreen kind="detail" title={QR_TITLE} origin={LIVE_DIRECTION_ORIGIN} help={HELP}>
    <LiveDirectionQrSheet />
  </KkScreen>
);
