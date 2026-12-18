import { KkScreen } from '@furria/ui/KkScreen';
import { useParams } from '@tanstack/react-router';
import type { FC } from 'react';
import { toScreenHelp } from '@/features/help/screen-help';
import { PrintLogoKeeper } from '@/features/print-logos/components/PrintLogoKeeper';
import { parsePositiveId } from '@/lib/positive-id';
import { useGroupHubQuery } from '../api';
import { EDITOR_DENIED_MESSAGE, GROUP_LOGOS_ENTRY, toHubEditorOrigin } from '../group-hub-labels';
import { useKeepsGroupLogos } from '../hooks/use-keeps-group-logos';
import { GroupEditorSkeleton } from './GroupEditorSkeleton';
import { GroupEditorUnloaded } from './GroupEditorUnloaded';
import { GroupPrintLogosHelp } from './GroupPrintLogosHelp';
import { HubEditorDenied } from './HubEditorDenied';

const ROUTE_ID = '/_app/groups_/$groupId_/print-logos';

export const GroupPrintLogosScreen: FC = () => {
  const { groupId } = useParams({ from: ROUTE_ID });
  const id = parsePositiveId(groupId);
  const hub = useGroupHubQuery(id);
  const keepsLogos = useKeepsGroupLogos(hub.data);

  if (hub.data === undefined) {
    return <GroupEditorUnloaded groupId={id} />;
  }
  if (keepsLogos === null) {
    return <GroupEditorSkeleton />;
  }
  if (!keepsLogos) {
    return (
      <HubEditorDenied hub={hub.data} title={GROUP_LOGOS_ENTRY} message={EDITOR_DENIED_MESSAGE} />
    );
  }

  const owner = { kind: 'group', groupId: hub.data.groupId } as const;

  return (
    <KkScreen
      kind="detail"
      title={GROUP_LOGOS_ENTRY}
      origin={toHubEditorOrigin(hub.data)}
      help={toScreenHelp(<GroupPrintLogosHelp />)}
    >
      <PrintLogoKeeper owner={owner} />
    </KkScreen>
  );
};
