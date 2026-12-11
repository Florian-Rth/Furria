import type { FC } from 'react';
import { useHubDanceTools } from '../hooks/use-hub-dance-tools';
import type { GroupHub } from '../schemas';
import { DanceRenameSheet } from './DanceRenameSheet';
import { HubDancesSheet } from './HubDancesSheet';
import { NewDanceNameSheet } from './NewDanceNameSheet';

interface HubDanceToolsProps {
  hub: GroupHub;
}

export const HubDanceTools: FC<HubDanceToolsProps> = ({ hub }) => {
  const tools = useHubDanceTools(hub.groupId);
  const nameSheet =
    tools.sessionYear === null ? null : (
      <NewDanceNameSheet
        flow={tools.newDance}
        groupName={hub.name}
        sessionYear={tools.sessionYear}
      />
    );

  return (
    <>
      <HubDancesSheet tools={tools} />
      {nameSheet}
      <DanceRenameSheet flow={tools.rename} />
    </>
  );
};
