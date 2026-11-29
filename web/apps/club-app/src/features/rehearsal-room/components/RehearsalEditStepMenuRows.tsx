import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { mergeWithOf, STEP_DELETE, STEP_NAME, SWAP } from '../edit-copy';
import type { StepMenu } from '../hooks/use-step-tools';
import { RehearsalEditPartRows } from './RehearsalEditPartRows';

interface RehearsalEditStepMenuRowsProps {
  menu: StepMenu;
}

export const RehearsalEditStepMenuRows: FC<RehearsalEditStepMenuRowsProps> = ({ menu }) => {
  const swap =
    menu.swap === null ? null : (
      <KkRehearsalPractice.MenuRow label={SWAP} icon="swap" onSelect={menu.swap} />
    );
  const merge =
    menu.mergeNumber === null ? null : (
      <KkRehearsalPractice.MenuRow
        label={mergeWithOf(menu.mergeNumber)}
        icon="merge"
        onSelect={menu.merge}
      />
    );

  return (
    <>
      <KkRehearsalPractice.MenuRow
        label={STEP_NAME}
        icon="edit"
        value={menu.title}
        onSelect={menu.rename}
      />
      {swap}
      {merge}
      <RehearsalEditPartRows part={menu.part} />
      <KkRehearsalPractice.MenuRow
        label={STEP_DELETE}
        icon="delete"
        tone="danger"
        onSelect={menu.remove}
      />
    </>
  );
};
