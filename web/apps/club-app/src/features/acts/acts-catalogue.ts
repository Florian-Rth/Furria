import type { ActGroup, ActKindRef, CatalogueAct } from '@/features/running-order/schemas';
import { normalizeForSearch } from '@/lib/text';
import type { ActsFilter } from './schemas';

export interface ActsFilterEntry {
  filter: ActsFilter;
  kindName: string | null;
  count: number;
}

export interface ActSection {
  id: string;
  group: ActGroup | null;
  acts: CatalogueAct[];
}

const COLLATOR = new Intl.Collator('de-DE');
const POINTS_SECTION_ID = 'points';

export const matchesFilter = (act: CatalogueAct, filter: ActsFilter): boolean => {
  if (filter === 'archive') {
    return act.archived;
  }
  if (act.archived) {
    return false;
  }

  switch (filter) {
    case 'all':
      return true;
    case 'points':
      return act.group === null;
    default:
      return act.actKind?.actKindId === filter;
  }
};

const kindsCarriedBy = (acts: readonly CatalogueAct[]): ActKindRef[] =>
  acts.flatMap((act) => (act.archived || act.actKind === null ? [] : [act.actKind]));

export const filterKindsOf = (
  clubKinds: readonly ActKindRef[],
  acts: readonly CatalogueAct[],
): ActKindRef[] => {
  const kinds = new Map<number, ActKindRef>();

  for (const kind of [...clubKinds, ...kindsCarriedBy(acts)]) {
    if (!kinds.has(kind.actKindId)) {
      kinds.set(kind.actKindId, kind);
    }
  }

  return [...kinds.values()];
};

export const knownFilterOf = (
  requested: ActsFilter,
  entries: readonly ActsFilterEntry[],
  kindsKnown: boolean,
): ActsFilter =>
  typeof requested === 'number' &&
  kindsKnown &&
  !entries.some((entry) => entry.filter === requested)
    ? 'all'
    : requested;

export const filterEntriesOf = (
  acts: readonly CatalogueAct[],
  kinds: readonly ActKindRef[],
): ActsFilterEntry[] => {
  const entryOf = (filter: ActsFilter, kindName: string | null): ActsFilterEntry => ({
    filter,
    kindName,
    count: acts.filter((act) => matchesFilter(act, filter)).length,
  });

  return [
    entryOf('all', null),
    ...kinds.map((kind) => entryOf(kind.actKindId, kind.name)),
    entryOf('points', null),
    entryOf('archive', null),
  ];
};

const searchTermOf = (query: string | null): string | null => {
  const term = normalizeForSearch(query?.trim() ?? '');

  return term === '' ? null : term;
};

export const matchesQuery = (act: CatalogueAct, query: string | null): boolean => {
  const term = searchTermOf(query);

  if (term === null) {
    return true;
  }

  const haystack = [
    act.name,
    act.group?.name ?? '',
    ...act.cast.map((person) => `${person.firstName} ${person.lastName}`),
  ];

  return haystack.some((text) => normalizeForSearch(text).includes(term));
};

const byName = (left: CatalogueAct, right: CatalogueAct): number =>
  COLLATOR.compare(left.name, right.name);

export const actSectionsOf = (acts: readonly CatalogueAct[]): ActSection[] => {
  const groups = new Map<number, ActSection>();
  const points: CatalogueAct[] = [];

  for (const act of acts) {
    if (act.group === null) {
      points.push(act);
      continue;
    }

    const section = groups.get(act.group.groupId);

    if (section === undefined) {
      groups.set(act.group.groupId, {
        id: `group:${act.group.groupId}`,
        group: act.group,
        acts: [act],
      });
    } else {
      section.acts.push(act);
    }
  }

  const grouped = [...groups.values()]
    .map((section) => ({ ...section, acts: section.acts.sort(byName) }))
    .sort((left, right) => COLLATOR.compare(left.group?.name ?? '', right.group?.name ?? ''));

  return points.length === 0
    ? grouped
    : [...grouped, { id: POINTS_SECTION_ID, group: null, acts: points.sort(byName) }];
};

const groupMatchesQuery = (group: ActGroup, query: string | null): boolean => {
  const term = searchTermOf(query);

  return term === null || normalizeForSearch(group.name).includes(term);
};

const groupsWithoutActOf = (
  groups: readonly ActGroup[],
  acts: readonly CatalogueAct[],
  query: string | null,
): ActSection[] =>
  groups
    .filter(
      (group) =>
        groupMatchesQuery(group, query) &&
        !acts.some((act) => !act.archived && act.group?.groupId === group.groupId),
    )
    .map((group) => ({ id: `group:${group.groupId}`, group, acts: [] }));

const sectionTitleOf = (section: ActSection): string => section.group?.name ?? '';

export const visibleSectionsOf = (
  acts: readonly CatalogueAct[],
  groups: readonly ActGroup[],
  filter: ActsFilter,
  query: string | null,
): ActSection[] => {
  const sections = actSectionsOf(
    acts.filter((act) => matchesFilter(act, filter) && matchesQuery(act, query)),
  );

  if (filter !== 'all') {
    return sections;
  }

  const grouped = [
    ...sections.filter((section) => section.group !== null),
    ...groupsWithoutActOf(groups, acts, query),
  ].sort((left, right) => COLLATOR.compare(sectionTitleOf(left), sectionTitleOf(right)));

  return [...grouped, ...sections.filter((section) => section.group === null)];
};

export const knownGroupsOf = (
  listed: readonly ActGroup[],
  acts: readonly CatalogueAct[],
): ActGroup[] => {
  const groups = new Map<number, ActGroup>();

  for (const group of [
    ...listed,
    ...acts.flatMap((act) => (act.group === null ? [] : [act.group])),
  ]) {
    if (!groups.has(group.groupId)) {
      groups.set(group.groupId, group);
    }
  }

  return [...groups.values()].sort((left, right) => COLLATOR.compare(left.name, right.name));
};
