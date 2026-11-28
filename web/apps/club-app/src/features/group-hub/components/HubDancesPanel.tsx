import { KkButton } from '@furria/ui/KkButton';
import { KkErrorState } from '@furria/ui/KkErrorState';
import { KkPanel } from '@furria/ui/KkPanel';
import { KkRehearsalRooms } from '@furria/ui/KkRehearsalRooms';
import { KkSkeletonRow } from '@furria/ui/KkSkeletonRow';
import type { FC } from 'react';
import { HUB_HELP_SPOTS } from '../group-hub-help-copy';
import { useDanceInfo } from '../hooks/use-dance-info';
import { useHubDances } from '../hooks/use-hub-dances';
import { useNewDance } from '../hooks/use-new-dance';
import {
  ANOTHER_DANCE_LABEL,
  BETA_BADGE,
  EARLIER_LABEL,
  EMPTY_ROOM_NAME,
  ERROR_TITLE,
  INFO_LABEL,
  NEW_DANCE_LABEL,
  RETRY_LABEL,
  ROOMS_LABEL,
  toRoomEyebrow,
} from '../hub-dances-copy';
import type { GroupHub } from '../schemas';
import { HubDanceInfoSheet } from './HubDanceInfoSheet';
import { HubDanceRoom } from './HubDanceRoom';
import { HubPastDanceRoom } from './HubPastDanceRoom';
import { NewDanceNameSheet } from './NewDanceNameSheet';
import { NewDanceSpotsSheet } from './NewDanceSpotsSheet';

const SKELETON_ROWS = 1;

interface HubDancesPanelProps {
  hub: GroupHub;
  canCreate: boolean;
}

export const HubDancesPanel: FC<HubDancesPanelProps> = ({ hub, canCreate }) => {
  const view = useHubDances(hub.groupId);
  const info = useDanceInfo();
  const dances = view.dances;
  const newDance = useNewDance(hub.groupId, dances?.relevantSessionYear ?? null);

  const showGeneralInfo = (): void => {
    info.show(null);
  };

  if (dances === null) {
    const retry = (
      <KkButton size="small" variant="outlined" onClick={view.retry}>
        {RETRY_LABEL}
      </KkButton>
    );
    const state =
      view.errorMessage === null ? (
        <KkSkeletonRow count={SKELETON_ROWS} shape="select" />
      ) : (
        <KkErrorState title={ERROR_TITLE} description={view.errorMessage} action={retry} />
      );

    return <KkPanel variant="block">{state}</KkPanel>;
  }

  const hasCurrent = dances.current.length > 0;
  const emptyEyebrow = toRoomEyebrow(dances.relevantSessionYear);
  const generalInfo = { label: INFO_LABEL, onClick: showGeneralInfo };
  const rooms = dances.current.map((dance) => (
    <HubDanceRoom key={dance.actId} dance={dance} groupId={hub.groupId} onInfo={info.show} />
  ));
  const emptyRoom = hasCurrent ? null : (
    <KkRehearsalRooms.EmptyRoom
      eyebrow={emptyEyebrow}
      badge={BETA_BADGE}
      name={EMPTY_ROOM_NAME}
      info={generalInfo}
    />
  );
  const firstDance =
    canCreate && !hasCurrent ? (
      <KkRehearsalRooms.Actions>
        <KkButton size="small" onClick={newDance.start}>
          {NEW_DANCE_LABEL}
        </KkButton>
      </KkRehearsalRooms.Actions>
    ) : null;
  const anotherDance =
    canCreate && hasCurrent ? (
      <KkRehearsalRooms.Add label={ANOTHER_DANCE_LABEL} onClick={newDance.start} />
    ) : null;
  const earlierRooms = dances.earlier.map((dance) => (
    <HubPastDanceRoom key={dance.actId} dance={dance} groupId={hub.groupId} />
  ));
  const earlierLabel =
    earlierRooms.length === 0 ? null : (
      <KkRehearsalRooms.Label>{EARLIER_LABEL}</KkRehearsalRooms.Label>
    );
  const creationSheets = canCreate ? (
    <>
      <NewDanceNameSheet
        flow={newDance}
        groupName={hub.name}
        sessionYear={dances.relevantSessionYear}
      />
      <NewDanceSpotsSheet flow={newDance} members={hub.members} />
    </>
  ) : null;

  return (
    <>
      <KkRehearsalRooms label={ROOMS_LABEL} landing={HUB_HELP_SPOTS.dances}>
        {rooms}
        {emptyRoom}
        {firstDance}
        {anotherDance}
        {earlierLabel}
        {earlierRooms}
      </KkRehearsalRooms>
      <HubDanceInfoSheet dance={info.dance} />
      {creationSheets}
    </>
  );
};
