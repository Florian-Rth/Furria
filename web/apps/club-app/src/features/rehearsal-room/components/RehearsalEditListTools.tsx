import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC, PropsWithChildren } from 'react';
import { DONE } from '../edit-copy';

interface RehearsalEditListToolsProps extends PropsWithChildren {
  title: string;
  closeLabel: string;
  onClose: () => void;
}

export const RehearsalEditListTools: FC<RehearsalEditListToolsProps> = ({
  title,
  closeLabel,
  onClose,
  children,
}) => (
  <KkRehearsalEditor.Tools label={title}>
    <KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Title text={title} />
      <KkRehearsalEditor.Leave text={DONE} label={closeLabel} kind="done" onPress={onClose} />
    </KkRehearsalEditor.Caption>
    {children}
  </KkRehearsalEditor.Tools>
);
