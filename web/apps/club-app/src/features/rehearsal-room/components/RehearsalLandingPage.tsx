import { KkScreen } from '@furria/ui/KkScreen';
import type { FC } from 'react';
import { useStudioVisit } from '@/features/act-studio/hooks/use-studio-visit';
import { ActLoadGate } from '@/features/acts/components/ActLoadGate';
import type { ActScreenSearch } from '@/features/acts/schemas';
import { toScreenHelp } from '@/features/help/screen-help';
import { useRehearsalLanding } from '../hooks/use-rehearsal-landing';
import { RehearsalLandingBody } from './RehearsalLandingBody';
import { RehearsalLandingHelp } from './RehearsalLandingHelp';

interface RehearsalLandingPageProps {
  actId: string;
  search: ActScreenSearch;
}

export const RehearsalLandingPage: FC<RehearsalLandingPageProps> = ({ actId, search }) => {
  const landing = useRehearsalLanding(actId, search);
  useStudioVisit(landing.load.actId);
  const title = landing.view?.title ?? landing.load.name;
  const help = toScreenHelp(
    <RehearsalLandingHelp
      editable={landing.editable}
      configurable={landing.configurable}
      past={landing.past}
    />,
  );
  const body =
    landing.view === null ? null : (
      <RehearsalLandingBody view={landing.view} practiseFrom={landing.practiseFrom} />
    );

  return (
    <ActLoadGate load={landing.load} title={title} origin={landing.origin}>
      <KkScreen
        kind="detail"
        title={title}
        origin={landing.origin}
        actions={landing.actions}
        help={help}
      >
        {body}
      </KkScreen>
    </ActLoadGate>
  );
};
