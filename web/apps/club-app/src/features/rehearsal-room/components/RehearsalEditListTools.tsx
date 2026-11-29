import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC, PropsWithChildren } from 'react';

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
      <KkRehearsalEditor.Close label={closeLabel} onPress={onClose} />
      <KkRehearsalEditor.Title text={title} />
    </KkRehearsalEditor.Caption>
    {children}
  </KkRehearsalEditor.Tools>
);
