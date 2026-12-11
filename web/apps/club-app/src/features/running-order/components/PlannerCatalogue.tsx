import { KkNumberedList } from '@furria/ui/KkNumberedList';
import Stack from '@mui/material/Stack';
import type { FC, ReactNode } from 'react';
import type { GroupTone } from '@/lib/group-tone';
import type { CatalogueRow, CatalogueSection } from '../planner-catalogue';
import { usePlanner } from '../planner-context';
import { CATALOGUE_EMPTY, CATALOGUE_TITLE, GROUPS_TITLE, POINTS_TITLE } from '../planner-copy';
import { RUNNING_ORDER_HELP_SPOTS } from '../running-order-help-copy';
import { PlannerActsLinks } from './PlannerActsLinks';
import { PlannerCatalogueActRow } from './PlannerCatalogueActRow';
import { PlannerCatalogueGroupRow } from './PlannerCatalogueGroupRow';
import { PlannerPrevious } from './PlannerPrevious';

const SECTION_TITLES: Record<Exclude<CatalogueSection['kind'], 'group'>, string> = {
  groups: GROUPS_TITLE,
  points: POINTS_TITLE,
};

const titleOf = (section: CatalogueSection): string =>
  section.kind === 'group' ? section.group.name : SECTION_TITLES[section.kind];

const toneOf = (section: CatalogueSection): GroupTone | null | undefined =>
  section.kind === 'group' ? section.group.tone : undefined;

const rowOf = (row: CatalogueRow): ReactNode =>
  row.kind === 'act' ? (
    <PlannerCatalogueActRow key={row.key} row={row} />
  ) : (
    <PlannerCatalogueGroupRow key={row.key} row={row} />
  );

export const PlannerCatalogue: FC = () => {
  const planner = usePlanner();

  if (!planner.catalogueReady) {
    return null;
  }

  const sections = planner.catalogue.flatMap((section) => [
    <KkNumberedList.Section key={section.id} title={titleOf(section)} tone={toneOf(section)} />,
    ...section.rows.map(rowOf),
  ]);
  const empty =
    sections.length === 0 ? <KkNumberedList.Empty>{CATALOGUE_EMPTY}</KkNumberedList.Empty> : null;

  return (
    <Stack sx={{ gap: 1, minWidth: 0 }}>
      <PlannerPrevious />
      <KkNumberedList label={CATALOGUE_TITLE} landing={RUNNING_ORDER_HELP_SPOTS.list}>
        {sections}
        {empty}
      </KkNumberedList>
      <PlannerActsLinks />
    </Stack>
  );
};
