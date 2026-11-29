import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { PART_DISSOLVE, PART_ENDS_HERE, PART_NAME, PART_STARTS_HERE } from '../edit-copy';
import type { PartMenu } from '../hooks/use-step-parts';

interface RehearsalEditPartRowsProps {
  part: PartMenu;
}

export const RehearsalEditPartRows: FC<RehearsalEditPartRowsProps> = ({ part }) => {
  const start =
    part.start === null ? null : (
      <KkRehearsalPractice.MenuRow
        label={PART_STARTS_HERE}
        icon="partStart"
        onSelect={part.start}
      />
    );
  const end =
    part.end === null ? null : (
      <KkRehearsalPractice.MenuRow
        label={PART_ENDS_HERE}
        icon="partEnd"
        value={part.end.name}
        onSelect={part.end.onSelect}
      />
    );
  const held =
    part.held === null ? null : (
      <>
        <KkRehearsalPractice.MenuRow
          label={PART_NAME}
          icon="edit"
          value={part.held.name}
          onSelect={part.held.rename}
        />
        <KkRehearsalPractice.MenuRow
          label={PART_DISSOLVE}
          icon="ungroup"
          onSelect={part.held.dissolve}
        />
      </>
    );

  return (
    <>
      {start}
      {end}
      {held}
    </>
  );
};
