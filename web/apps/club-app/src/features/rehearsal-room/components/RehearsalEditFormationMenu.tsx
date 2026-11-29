import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { FACING, FORMATION_MORE, HOLDER, SELECT_ALL } from '../edit-copy';
import { useFormationMenu } from '../hooks/use-formation-menu';
import { CLOSE_LABEL } from '../rehearsal-copy';

export const RehearsalEditFormationMenu: FC = () => {
  const menu = useFormationMenu();
  const selectAll =
    menu.selectAll === null ? null : (
      <KkRehearsalPractice.MenuRow label={SELECT_ALL} icon="selectAll" onSelect={menu.selectAll} />
    );
  const facing =
    menu.facing === null ? null : (
      <KkRehearsalPractice.MenuRow
        label={FACING}
        icon="facing"
        value={menu.facing.value}
        onSelect={menu.facing.open}
      />
    );
  const holder =
    menu.holder === null ? null : (
      <KkRehearsalPractice.MenuRow
        label={HOLDER}
        icon="person"
        value={menu.holder.value}
        onSelect={menu.holder.open}
      />
    );

  return (
    <KkBottomDrawer
      open={menu.open}
      label={FORMATION_MORE}
      closeLabel={CLOSE_LABEL}
      onClose={menu.close}
    >
      <KkRehearsalPractice.Menu>
        {selectAll}
        {facing}
        {holder}
      </KkRehearsalPractice.Menu>
    </KkBottomDrawer>
  );
};
