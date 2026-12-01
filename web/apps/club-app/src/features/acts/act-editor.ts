import type {
  ActForm,
  ActKindRef,
  ActWishBody,
  ActWishKind,
  CatalogueAct,
  Strength,
} from '@/features/running-order/schemas';
import { ACT_NAME_MAX_LENGTH, ACT_WISH_KINDS } from '@/features/running-order/schemas';

export interface ActDraft {
  name: string;
  groupId: number | null;
  actKindId: number | null;
  sessionYear: number | null;
  wishes: ActWishBody[];
}

export type NameIssue = 'missing' | 'tooLong';

export interface EditorState {
  dirty: boolean;
  nameIssue: NameIssue | null;
  canSave: boolean;
}

const wishOrder = (kind: ActWishKind): number => ACT_WISH_KINDS.indexOf(kind);

const sortedWishes = (wishes: readonly ActWishBody[]): ActWishBody[] =>
  [...wishes].sort((left, right) => wishOrder(left.kind) - wishOrder(right.kind));

export const draftOfAct = (act: CatalogueAct): ActDraft => ({
  name: act.name,
  groupId: act.group?.groupId ?? null,
  actKindId: act.group === null ? (act.actKind?.actKindId ?? null) : null,
  sessionYear: act.sessionYear,
  wishes: sortedWishes(act.wishes.map(({ kind, strength }) => ({ kind, strength }))),
});

export const newActDraft = (groupId: number | null, relevantYear: number): ActDraft => ({
  name: '',
  groupId,
  actKindId: null,
  sessionYear: groupId === null ? null : relevantYear,
  wishes: [],
});

export const nameIssueOf = (name: string): NameIssue | null => {
  const trimmed = name.trim();

  if (trimmed === '') {
    return 'missing';
  }

  return trimmed.length > ACT_NAME_MAX_LENGTH ? 'tooLong' : null;
};

const chosenActKindIdOf = (draft: ActDraft): number | null =>
  draft.groupId === null ? draft.actKindId : null;

const fingerprintOf = (draft: ActDraft): string =>
  JSON.stringify({
    name: draft.name.trim(),
    groupId: draft.groupId,
    actKindId: chosenActKindIdOf(draft),
    sessionYear: draft.sessionYear,
    wishes: sortedWishes(draft.wishes),
  });

export const editorStateOf = (
  initial: ActDraft,
  draft: ActDraft,
  isNew: boolean,
  closed: boolean,
): EditorState => {
  const dirty = fingerprintOf(initial) !== fingerprintOf(draft);
  const nameIssue = nameIssueOf(draft.name);

  return { dirty, nameIssue, canSave: !closed && nameIssue === null && (dirty || isNew) };
};

export const isTimeless = (draft: ActDraft): boolean => draft.groupId === null;

export const withGroup = (
  draft: ActDraft,
  groupId: number | null,
  relevantYear: number,
): ActDraft => ({
  ...draft,
  groupId,
  sessionYear: groupId === null ? null : (draft.sessionYear ?? relevantYear),
});

export const withActKind = (draft: ActDraft, actKindId: number): ActDraft => ({
  ...draft,
  actKindId: draft.actKindId === actKindId ? null : actKindId,
});

export const actKindsToChooseOf = (
  running: readonly ActKindRef[],
  current: ActKindRef | null,
): ActKindRef[] =>
  current === null || running.some((kind) => kind.actKindId === current.actKindId)
    ? [...running]
    : [...running, current];

export const sessionYearsToChoose = (relevantYear: number, chosen: number | null): number[] => {
  const offered = [relevantYear, relevantYear + 1];

  return chosen === null || offered.includes(chosen)
    ? offered
    : [...offered, chosen].sort((left, right) => left - right);
};

export const withWish = (draft: ActDraft, kind: ActWishKind, strength: Strength): ActDraft => ({
  ...draft,
  wishes: sortedWishes([...draft.wishes.filter((wish) => wish.kind !== kind), { kind, strength }]),
});

export const withoutWish = (draft: ActDraft, kind: ActWishKind): ActDraft => ({
  ...draft,
  wishes: draft.wishes.filter((wish) => wish.kind !== kind),
});

export const actBodyOf = (draft: ActDraft): ActForm => ({
  name: draft.name.trim(),
  groupId: draft.groupId,
  actKindId: chosenActKindIdOf(draft),
  sessionYear: draft.groupId === null ? null : draft.sessionYear,
  wishes: sortedWishes(draft.wishes),
});
