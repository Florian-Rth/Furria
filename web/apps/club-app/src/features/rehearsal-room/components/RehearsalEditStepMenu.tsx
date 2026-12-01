import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { STEP_MENU_LABEL } from '../edit-copy';
import type { StepMenu } from '../hooks/use-step-tools';
import { CLOSE_LABEL } from '../rehearsal-copy';
import { RehearsalEditStepMenuRows } from './RehearsalEditStepMenuRows';

interface RehearsalEditStepMenuProps {
  menu: StepMenu;
}

export const RehearsalEditStepMenu: FC<RehearsalEditStepMenuProps> = ({ menu }) => (
  <KkBottomDrawer
    open={menu.open}
    label={STEP_MENU_LABEL}
    closeLabel={CLOSE_LABEL}
    onClose={menu.close}
  >
    <KkRehearsalPractice.Menu>
      <RehearsalEditStepMenuRows menu={menu} />
    </KkRehearsalPractice.Menu>
  </KkBottomDrawer>
);
