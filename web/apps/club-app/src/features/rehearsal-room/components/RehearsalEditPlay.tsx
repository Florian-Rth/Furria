import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { useEditor } from '../edit-context';

export const RehearsalEditPlay: FC = () => {
  const { practice } = useEditor();
  const locked = !practice.canPlay;

  return (
    <KkRehearsalPractice.Play
      playing={practice.playing}
      label={practice.playLabel}
      disabled={locked}
      size="small"
      onToggle={practice.toggle}
    />
  );
};
