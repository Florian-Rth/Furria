import { KkHubRow } from '@furria/ui/KkHubRow';
import { KkPanel } from '@furria/ui/KkPanel';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { ACT_KINDS_PATH } from '@/features/act-kinds/act-kinds-paths';
import { KIND_FILTER_ICON, KINDS_LINK_LABEL } from '../acts-copy';
import { ACTS_HELP_SPOTS } from '../acts-help-copy';
import type { ActsHub } from '../hooks/use-acts-hub';

interface ActsKindsLinkProps {
  hub: ActsHub;
}

export const ActsKindsLink: FC<ActsKindsLinkProps> = ({ hub }) => {
  const meta = hub.kindsLine ?? undefined;

  return (
    <KkPanel landing={ACTS_HELP_SPOTS.kinds}>
      <KkHubRow
        label={KINDS_LINK_LABEL}
        icon={KIND_FILTER_ICON}
        meta={meta}
        component={Link}
        to={ACT_KINDS_PATH}
      />
    </KkPanel>
  );
};
