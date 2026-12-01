import Stack from '@mui/material/Stack';
import type { FC } from 'react';
import { placedLinesOf, unplacedLinesOf } from '@/features/running-order/running-order-ops';
import { useWishBoard } from '../hooks/use-wish-board';
import { usePlanner } from '../planner-context';
import { ACTS_WISHES_TITLE } from '../planner-copy';
import { PlannerDetailSection } from './PlannerDetailSection';
import { PlannerSpreadWishes } from './PlannerSpreadWishes';
import { PlannerWishGroup } from './PlannerWishGroup';

export const PlannerWishBoard: FC = () => {
  const planner = usePlanner();
  const board = useWishBoard();
  const placed = placedLinesOf(planner.draft).map((line, index) => ({ line, number: index + 1 }));
  const waiting = unplacedLinesOf(planner.draft).map((line) => ({ line, number: null }));
  const groups = [...placed, ...waiting].map(({ line, number }) => {
    const toggle = (): void => {
      board.toggleAdding(line.key);
    };

    return (
      <PlannerWishGroup
        key={line.key}
        line={line}
        number={number}
        adding={board.addingKey === line.key}
        onToggleAdding={toggle}
      />
    );
  });

  return (
    <Stack sx={{ gap: 2.5, minWidth: 0 }}>
      <PlannerSpreadWishes />
      <PlannerDetailSection title={ACTS_WISHES_TITLE}>
        <Stack component="ul" sx={{ listStyle: 'none', m: 0, p: 0, minWidth: 0 }}>
          {groups}
        </Stack>
      </PlannerDetailSection>
    </Stack>
  );
};
