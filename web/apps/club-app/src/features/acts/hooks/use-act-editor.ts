import type { KkChoiceChip } from '@furria/ui/KkChoiceChips';
import { useState } from 'react';
import { runningActKindsOf } from '@/features/act-kinds/act-kinds-list';
import { useActKindsQuery } from '@/features/act-kinds/api';
import { useGroupHubQuery } from '@/features/group-hub/api';
import { useGroupsQuery } from '@/features/groups/api';
import { useActMutations, useRunningOrdersQuery } from '@/features/running-order/api';
import { usePlansRunningOrder } from '@/features/running-order/hooks/use-plans-running-order';
import type {
  ActGroup,
  ActKindRef,
  ActRef,
  ActWishKind,
  CatalogueAct,
  Strength,
} from '@/features/running-order/schemas';
import type { PortraitPersonRef } from '@/lib/api/schemas';
import { relevantSessionYear } from '@/lib/club';
import { useNow } from '@/lib/use-now';
import type { ActDraft, EditorState } from '../act-editor';
import {
  actBodyOf,
  actKindsToChooseOf,
  draftOfAct,
  editorStateOf,
  isTimeless,
  newActDraft,
  sessionYearsToChoose,
  withActKind,
  withGroup,
  withoutWish,
  withWish,
} from '../act-editor';
import { knownGroupsOf } from '../acts-catalogue';
import { NO_GROUP_OPTION, toSessionLabel } from '../acts-copy';
import type { SharedAct } from '../acts-overlap';
import { sharedActsOf } from '../acts-overlap';
import { upcomingRunsOf } from '../acts-runs';

const NO_MEMBERS: readonly PortraitPersonRef[] = [];

const kindChoicesOf = (kinds: readonly ActKindRef[], closed: boolean): KkChoiceChip[] =>
  kinds.map((kind) => ({ id: String(kind.actKindId), label: kind.name, disabled: closed }));
const CLOCK_MS = 60_000;
const DEFAULT_WISH_STRENGTH: Strength = 'must';

export interface ActEditor {
  act: CatalogueAct | null;
  isNew: boolean;
  closed: boolean;
  setsWishes: boolean;
  draft: ActDraft;
  state: EditorState;
  showsNameIssue: boolean;
  headerAct: ActRef;
  canChooseGroup: boolean;
  groupChoices: KkChoiceChip[];
  choosesKind: boolean;
  kindChoices: KkChoiceChip[];
  kindValue: string | null;
  kindName: string | null;
  showsSession: boolean;
  sessionChoices: KkChoiceChip[];
  shared: SharedAct[];
  wishStrength: Strength | null;
  isSaving: boolean;
  isArchiving: boolean;
  rename: (name: string) => void;
  chooseKind: (value: string) => void;
  chooseSession: (value: string) => void;
  chooseGroup: (value: string) => void;
  chooseWishStrength: (strength: Strength) => void;
  addWish: (kind: ActWishKind) => void;
  removeWish: (kind: ActWishKind) => void;
  save: () => void;
  toggleArchived: () => void;
}

interface ActEditorOptions {
  act: CatalogueAct | null;
  acts: readonly CatalogueAct[];
  fixedGroupId: number | null;
  onCreated: (actId: number, sessionYear: number | null) => void;
}

const groupOf = (
  groupId: number | null,
  act: CatalogueAct | null,
  hubGroup: ActGroup | null,
  listed: readonly ActGroup[],
): ActGroup | null => {
  if (groupId === null) {
    return null;
  }
  if (hubGroup?.groupId === groupId) {
    return hubGroup;
  }
  if (act?.group?.groupId === groupId) {
    return act.group;
  }

  return listed.find((group) => group.groupId === groupId) ?? null;
};

const shownKindNameOf = (
  draft: ActDraft,
  act: CatalogueAct | null,
  choices: readonly ActKindRef[],
  hubKindName: string | null | undefined,
): string | null => {
  if (draft.groupId === null) {
    return choices.find((kind) => kind.actKindId === draft.actKindId)?.name ?? null;
  }
  if (act?.group?.groupId === draft.groupId) {
    return act.actKind?.name ?? null;
  }

  return hubKindName ?? null;
};

const membersOf = (
  act: CatalogueAct | null,
  groupId: number | null,
  hubMembers: readonly PortraitPersonRef[] | undefined,
): readonly PortraitPersonRef[] | null => {
  if (groupId === null) {
    return NO_MEMBERS;
  }

  return act?.group?.groupId === groupId ? act.cast : (hubMembers ?? null);
};

export const useActEditor = ({
  act,
  acts,
  fixedGroupId,
  onCreated,
}: ActEditorOptions): ActEditor => {
  const isNew = act === null;
  const closed = act?.closed === true;
  const now = useNow(CLOCK_MS);
  const relevantYear = relevantSessionYear(now);
  const initial = act === null ? newActDraft(fixedGroupId, relevantYear) : draftOfAct(act);
  const [draft, setDraft] = useState<ActDraft>(initial);
  const [touched, setTouched] = useState(false);
  const [wishStrength, setWishStrength] = useState<Strength | null>(null);
  const canChooseGroup = fixedGroupId === null;
  const groups = useGroupsQuery(canChooseGroup);
  const hub = useGroupHubQuery(draft.groupId);
  const mutations = useActMutations();
  const plans = usePlansRunningOrder();
  const actKinds = useActKindsQuery(plans);
  const runningOrders = useRunningOrdersQuery(plans);
  const hubData = hub.data?.groupId === draft.groupId ? hub.data : undefined;
  const members = membersOf(act, draft.groupId, hubData?.members);
  const listedGroups = knownGroupsOf(
    (groups.data?.groups ?? [])
      .filter((group) => !group.isManagementGroup)
      .map((group) => ({
        groupId: group.groupId,
        name: group.name,
        tone: group.tone,
        icon: group.icon,
        picture: group.picture,
      })),
    acts,
  );
  const hubGroup: ActGroup | null =
    hubData === undefined
      ? null
      : {
          groupId: hubData.groupId,
          name: hubData.name,
          tone: hubData.tone,
          icon: hubData.icon,
          picture: hubData.picture,
        };
  const groupChoices: KkChoiceChip[] = [
    { id: '', label: NO_GROUP_OPTION, icon: 'flag' },
    ...listedGroups.map((group) => ({ id: String(group.groupId), label: group.name })),
  ];
  const sessionChoices: KkChoiceChip[] = sessionYearsToChoose(relevantYear, draft.sessionYear).map(
    (year) => ({ id: String(year), label: toSessionLabel(year), disabled: closed }),
  );
  const currentKind = act?.group === null ? act.actKind : null;
  const kindsToChoose = actKindsToChooseOf(
    runningActKindsOf(actKinds.data?.actKinds ?? []),
    currentKind,
  );
  const kindName = shownKindNameOf(draft, act, kindsToChoose, hubData?.groupKindName);
  const state = editorStateOf(initial, draft, isNew, closed);
  const update = (next: (current: ActDraft) => ActDraft): void => {
    if (closed) {
      return;
    }

    setDraft((current) => next(current));
  };

  return {
    act,
    isNew,
    closed,
    setsWishes: plans && !closed,
    draft,
    state,
    showsNameIssue: touched && state.nameIssue !== null,
    headerAct: {
      actId: act?.actId ?? 0,
      name: draft.name,
      actKind: act?.actKind ?? null,
      group: groupOf(draft.groupId, act, hubGroup, listedGroups),
    },
    canChooseGroup,
    groupChoices,
    choosesKind: isTimeless(draft),
    kindChoices: kindChoicesOf(kindsToChoose, closed),
    kindValue: draft.actKindId === null ? null : String(draft.actKindId),
    kindName,
    showsSession: !isTimeless(draft),
    sessionChoices,
    shared: sharedActsOf(act?.actId ?? null, members ?? NO_MEMBERS, acts),
    wishStrength,
    isSaving: mutations.create.isPending || mutations.update.isPending,
    isArchiving: mutations.archive.isPending,
    rename: (name) => {
      setTouched(true);
      update((current) => ({ ...current, name }));
    },
    chooseKind: (value) => {
      update((current) => withActKind(current, Number(value)));
    },
    chooseSession: (value) => {
      update((current) => ({ ...current, sessionYear: Number(value) }));
    },
    chooseGroup: (value) => {
      const groupId = value === '' ? null : Number(value);

      update((current) => withGroup(current, groupId, relevantYear));
    },
    chooseWishStrength: (strength) => {
      setWishStrength(strength);
    },
    addWish: (kind) => {
      const strength = wishStrength ?? DEFAULT_WISH_STRENGTH;

      setWishStrength(strength);
      update((current) => withWish(current, kind, strength));
    },
    removeWish: (kind) => {
      update((current) => withoutWish(current, kind));
    },
    save: () => {
      setTouched(true);
      if (!state.canSave) {
        return;
      }

      const form = actBodyOf(draft);

      if (act === null) {
        mutations.create.mutate(
          { ...form, spotHolderIds: [] },
          {
            onSuccess: (created) => {
              onCreated(created.actId, form.sessionYear);
            },
          },
        );
        return;
      }

      mutations.update.mutate({ actId: act.actId, form });
    },
    toggleArchived: () => {
      if (act === null || closed) {
        return;
      }

      const runs = upcomingRunsOf(runningOrders.data?.runningOrders ?? [], now).get(act.actId);

      mutations.archive.mutate({
        actId: act.actId,
        name: act.name,
        archived: !act.archived,
        offersWithdrawal: !act.archived && plans && runs !== undefined,
      });
    },
  };
};
