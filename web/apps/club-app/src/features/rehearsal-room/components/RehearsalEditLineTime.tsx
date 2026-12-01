import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { LINE_TIME_LABEL } from '../edit-copy';
import { useLineTime } from '../hooks/use-line-time';

export const RehearsalEditLineTime: FC = () => {
  const { time, beat } = useLineTime();

  return <KkRehearsalEditor.Time label={LINE_TIME_LABEL} time={time} beat={beat} />;
};
