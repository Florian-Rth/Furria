import { KkBottomDrawer } from '@furria/ui/KkBottomDrawer';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC, PropsWithChildren } from 'react';
import { useEditor } from '../edit-context';
import { CLOSE_LABEL } from '../rehearsal-copy';

interface RehearsalEditPickerProps extends PropsWithChildren {
  title: string;
  scope: string;
  open: boolean;
  onClose: () => void;
}

export const RehearsalEditPicker: FC<RehearsalEditPickerProps> = ({
  title,
  scope,
  open,
  onClose,
  children,
}) => {
  const { wide } = useEditor();

  if (wide) {
    return (
      <KkRehearsalEditor.Section label={title}>
        <KkRehearsalEditor.Caption>
          <KkRehearsalEditor.Heading text={title} />
          <KkRehearsalEditor.Fact text={scope} />
        </KkRehearsalEditor.Caption>
        {children}
      </KkRehearsalEditor.Section>
    );
  }

  return (
    <KkBottomDrawer open={open} label={title} closeLabel={CLOSE_LABEL} onClose={onClose}>
      <KkRehearsalEditor.Sheet>
        <KkRehearsalEditor.Caption>
          <KkRehearsalEditor.Title text={title} />
          <KkRehearsalEditor.Fact text={scope} />
        </KkRehearsalEditor.Caption>
        {children}
      </KkRehearsalEditor.Sheet>
    </KkBottomDrawer>
  );
};
