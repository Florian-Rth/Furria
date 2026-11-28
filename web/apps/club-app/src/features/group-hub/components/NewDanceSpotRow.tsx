import { KkOrderPick } from '@furria/ui/KkOrderPick';
import type { FC } from 'react';
import type { SpotCandidate } from '../dance-spots';
import { spotOf } from '../dance-spots';
import { toSpotLabel } from '../hub-dances-copy';

interface NewDanceSpotRowProps {
  candidate: SpotCandidate;
  holderIds: readonly number[];
  onToggle: (personId: number) => void;
}

export const NewDanceSpotRow: FC<NewDanceSpotRowProps> = ({ candidate, holderIds, onToggle }) => {
  const spot = spotOf(holderIds, candidate.personId);
  const spotLabel = spot === null ? undefined : toSpotLabel(spot);
  const toggle = (): void => {
    onToggle(candidate.personId);
  };

  return (
    <KkOrderPick.Row
      label={candidate.name}
      position={spot}
      positionLabel={spotLabel}
      onToggle={toggle}
    />
  );
};
