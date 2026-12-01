import { KkButton } from '@furria/ui/KkButton';
import { KkWishChip } from '@furria/ui/KkWishChip';
import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { toSpreadSentence } from '@/features/running-order/running-order-copy';
import { usePlanner } from '../planner-context';
import { toTodaySwitchLabel, toWishStateLabel } from '../planner-copy';
import type { SpreadWish } from '../planner-wishes';

interface PlannerSpreadLineProps {
  wish: SpreadWish;
}

export const PlannerSpreadLine: FC<PlannerSpreadLineProps> = ({ wish }) => {
  const planner = usePlanner();
  const toggle = (): void => {
    planner.togglePause(wish.actKindId);
  };
  const label = toTodaySwitchLabel(wish.state);
  const sentence = toSpreadSentence(wish.name, wish.strength);
  const stateLabel = toWishStateLabel(wish.state);

  return (
    <Stack
      direction="row"
      sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, minWidth: 0 }}
    >
      <KkWishChip icon="wish" label={sentence} state={wish.state} stateLabel={stateLabel} />
      <KkButton size="small" variant="text" onClick={toggle} sx={{ flexShrink: 0 }}>
        {label}
      </KkButton>
    </Stack>
  );
};
