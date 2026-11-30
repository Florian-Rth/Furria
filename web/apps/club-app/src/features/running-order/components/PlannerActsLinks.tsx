import { KkButton } from '@furria/ui/KkButton';
import { KkIcon } from '@furria/ui/KkIcon';
import Stack from '@mui/material/Stack';
import { Link } from '@tanstack/react-router';
import type { FC } from 'react';
import { NEW_ACT_PANE_PATH } from '@/features/acts/acts-origin';
import { ACTS_PATH } from '@/features/session/app-sections';
import { usePlanner } from '../planner-context';
import { MANAGE_ACTS_LABEL, NEW_ACT_LABEL } from '../planner-copy';

export const PlannerActsLinks: FC = () => {
  const planner = usePlanner();
  const plannerSearch = { from: planner.eventId } as const;

  return (
    <Stack direction="row" sx={{ justifyContent: 'center', flexWrap: 'wrap', gap: 1 }}>
      <KkButton size="small" variant="text" component={Link} to={ACTS_PATH} search={plannerSearch}>
        {MANAGE_ACTS_LABEL}
      </KkButton>
      <KkButton
        size="small"
        variant="text"
        startIcon={<KkIcon name="add" size="small" />}
        component={Link}
        to={NEW_ACT_PANE_PATH}
        search={plannerSearch}
      >
        {NEW_ACT_LABEL}
      </KkButton>
    </Stack>
  );
};
