import { KkText } from '@furria/ui/KkText';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { usePlanner } from '../planner-context';
import { EVENING_WISHES_TITLE, NONE } from '../planner-copy';
import { spreadWishesOf } from '../planner-wishes';
import { PlannerDetailSection } from './PlannerDetailSection';
import { PlannerSpreadLine } from './PlannerSpreadLine';

export const PlannerSpreadWishes: FC = () => {
  const planner = usePlanner();
  const rows = spreadWishesOf(planner.draft, planner.findings).map((wish) => (
    <PlannerSpreadLine key={wish.actKindId} wish={wish} />
  ));
  const content =
    rows.length === 0 ? (
      <KkText variant="body2" tone="secondary">
        {NONE}
      </KkText>
    ) : (
      <Stack sx={{ gap: 0.5, minWidth: 0 }}>{rows}</Stack>
    );

  return <PlannerDetailSection title={EVENING_WISHES_TITLE}>{content}</PlannerDetailSection>;
};
