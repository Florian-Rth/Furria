import { KkMeta } from '@furria/ui/KkMeta';
import { KkNote } from '@furria/ui/KkNote';
import { KkOrderPick } from '@furria/ui/KkOrderPick';
import { KkSheet } from '@furria/ui/KkSheet';
import type { KkSheetAction } from '@furria/ui/sheet-actions';
import type { FC } from 'react';
import type { GroupDetailMember } from '@/features/group-detail/schemas';
import { spotCandidatesOf } from '../dance-spots';
import type { NewDanceFlow } from '../hooks/use-new-dance';
import {
  SHEET_CLOSE,
  SPOTS_LATER_LABEL,
  SPOTS_LIST_LABEL,
  SPOTS_NO_MEMBERS,
  SPOTS_SHEET_ID,
  SPOTS_SHEET_TITLE,
  toCreateLabel,
  toSpotsSheetLead,
} from '../hub-dances-copy';
import { NewDanceSpotRow } from './NewDanceSpotRow';

interface NewDanceSpotsSheetProps {
  flow: NewDanceFlow;
  members: readonly GroupDetailMember[];
}

export const NewDanceSpotsSheet: FC<NewDanceSpotsSheetProps> = ({ flow, members }) => {
  const candidates = spotCandidatesOf(members);
  const holders = flow.holderIds.length;
  const lead = toSpotsSheetLead(flow.trimmedName);
  const create: KkSheetAction = {
    label: toCreateLabel(holders),
    onClick: flow.createWithSpots,
    disabled: holders === 0 || flow.isCreating,
    loading: flow.isCreating,
  };
  const later: KkSheetAction = {
    label: SPOTS_LATER_LABEL,
    onClick: flow.createWithoutSpots,
    disabled: flow.isCreating,
  };
  const rows = candidates.map((candidate) => (
    <NewDanceSpotRow
      key={candidate.personId}
      candidate={candidate}
      holderIds={flow.holderIds}
      onToggle={flow.toggle}
    />
  ));
  const list =
    candidates.length === 0 ? (
      <KkNote>{SPOTS_NO_MEMBERS}</KkNote>
    ) : (
      <KkOrderPick label={SPOTS_LIST_LABEL}>{rows}</KkOrderPick>
    );

  return (
    <KkSheet id={SPOTS_SHEET_ID} title={SPOTS_SHEET_TITLE} closeLabel={SHEET_CLOSE}>
      <KkSheet.Body>
        <KkMeta>{lead}</KkMeta>
        {list}
      </KkSheet.Body>
      <KkSheet.Actions primary={create} secondary={later} />
    </KkSheet>
  );
};
