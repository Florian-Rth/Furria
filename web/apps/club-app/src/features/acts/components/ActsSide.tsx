import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkMasterDetail } from '@furria/ui/KkMasterDetail';
import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { ACTS_PATH } from '@/features/session/app-sections';
import { CLOSE_LABEL, NEW_ACT_TITLE } from '../acts-copy';
import type { ActsHub } from '../hooks/use-acts-hub';
import { ActPane } from './ActPane';

const PANE_SPAN = 5;
const NEW_PANE_KEY = 'new';

interface ActsSideProps {
  hub: ActsHub;
}

const keepSearch = <TSearch,>(previous: TSearch): TSearch => previous;

export const ActsSide: FC<ActsSideProps> = ({ hub }) => {
  if (hub.paneGone) {
    return <Navigate from={ACTS_PATH} to={ACTS_PATH} search={keepSearch} replace />;
  }
  if (hub.pane === null) {
    return null;
  }

  const act = hub.pane.kind === 'act' ? hub.pane.act : null;
  const paneKey = act === null ? NEW_PANE_KEY : String(act.actId);
  const label = act === null ? NEW_ACT_TITLE : act.name;
  const pane = (
    <ActPane
      key={paneKey}
      act={act}
      acts={hub.acts}
      fixedGroupId={null}
      framed={hub.isWide}
      onCreated={hub.created}
      onClose={hub.close}
    />
  );

  if (!hub.isWide) {
    return (
      <KkBottomDrawer open label={label} closeLabel={CLOSE_LABEL} onClose={hub.close}>
        {pane}
      </KkBottomDrawer>
    );
  }

  return <KkMasterDetail.Detail span={PANE_SPAN}>{pane}</KkMasterDetail.Detail>;
};
