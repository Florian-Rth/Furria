import { KkScreen } from '@furria/ui/KkScreen';
import { KkTitleHeader } from '@furria/ui/KkTitleHeader';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import {
  AREA_HANDOVERS,
  LIVE_DIRECTION_TITLE,
  MORE_SECTION,
} from '@/features/session/app-sections';
import { LiveDirectionListBody } from './LiveDirectionListBody';
import { LiveDirectionListHelp } from './LiveDirectionListHelp';

const HELP = toScreenHelp(<LiveDirectionListHelp />);

export const LiveDirectionListPage: FC = () => (
  <KkScreen
    kind="overview"
    section={MORE_SECTION}
    title={LIVE_DIRECTION_TITLE}
    header={<KkTitleHeader title={LIVE_DIRECTION_TITLE} />}
    handover={AREA_HANDOVERS.liveDirection}
    headerKind="title"
    help={HELP}
  >
    <LiveDirectionListBody />
  </KkScreen>
);
