import { KkPanelStack } from '@furria/ui/KkPanelStack';
import type { FC } from 'react';
import { GroupHistoryPanel } from '@/features/group-detail/components/GroupHistoryPanel';
import { toGroupTone } from '@/features/groups/group-identity';
import { mayStartIntakeForGroup } from '@/features/manage-intakes/intake-rules';
import { usePermissions } from '@/features/session/hooks/use-permissions';
import { useLanding } from '@/features/write/hooks/use-landing';
import { PERMISSION_KEYS } from '@/lib/api/schemas';
import { HUB_HELP_SPOTS } from '../group-hub-help-copy';
import { useHubDancesAccess } from '../hooks/use-hub-dances-access';
import { toHubPeople } from '../hub-people';
import type { GroupHub } from '../schemas';
import { HubCalendarEntriesPanel } from './HubCalendarEntriesPanel';
import { HubDancesPanel } from './HubDancesPanel';
import { HubDanceTools } from './HubDanceTools';
import { HubDescriptionLead } from './HubDescriptionLead';
import { HubMoreSheet } from './HubMoreSheet';
import { HubPeoplePanel } from './HubPeoplePanel';
import { HubUsualTrainingTimesPanel } from './HubUsualTrainingTimesPanel';

interface HubViewProps {
  hub: GroupHub;
}

export const HubView: FC<HubViewProps> = ({ hub }) => {
  const permissions = usePermissions();
  const dancesAccess = useHubDancesAccess(hub);
  const { highlightedKey } = useLanding();
  const tone = toGroupTone(hub.groupId, hub.tone);
  const people = toHubPeople(hub.members, hub.admins);
  const canStartIntake = mayStartIntakeForGroup(
    hub.viewerIsAdmin,
    permissions.has(PERMISSION_KEYS.personsManage),
  );
  const seesCalendarEntries = hub.viewerIsMember || hub.viewerMayManage;
  const hasHistory = hub.pastMembers.length > 0 || hub.pastAdmins.length > 0;

  const dances = dancesAccess.sees ? (
    <HubDancesPanel hub={hub} canCreate={dancesAccess.creates} />
  ) : null;

  const danceTools = dancesAccess.creates ? (
    <>
      <HubMoreSheet hub={hub} />
      <HubDanceTools hub={hub} />
    </>
  ) : null;

  const calendarEntries = seesCalendarEntries ? (
    <HubCalendarEntriesPanel
      groupId={hub.groupId}
      tone={tone}
      usualTimes={hub.usualTrainingTimes}
      canPlan={hub.viewerMayManage}
    />
  ) : null;

  const history =
    hub.viewerMayManage && hasHistory ? (
      <GroupHistoryPanel
        pastMembers={hub.pastMembers}
        pastAdmins={hub.pastAdmins}
        groupTone={tone}
        landing={HUB_HELP_SPOTS.history}
      />
    ) : null;

  return (
    <>
      <KkPanelStack>
        <HubDescriptionLead description={hub.description} />
        {dances}
        <HubUsualTrainingTimesPanel
          groupId={hub.groupId}
          tone={tone}
          usualTimes={hub.usualTrainingTimes}
          canManage={hub.viewerMayManage}
        />
        {calendarEntries}
        <HubPeoplePanel
          tone={tone}
          people={people}
          groupId={hub.groupId}
          groupName={hub.name}
          canManage={hub.viewerMayManage}
          canStartIntake={canStartIntake}
          highlightedKey={highlightedKey}
        />
        {history}
      </KkPanelStack>
      {danceTools}
    </>
  );
};
