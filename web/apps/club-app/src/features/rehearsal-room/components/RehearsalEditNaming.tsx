import type { FC } from 'react';
import { useEditor } from '../edit-context';
import type { Naming } from '../hooks/use-naming';
import { RehearsalEditNameField } from './RehearsalEditNameField';
import { RehearsalEditNameSheet } from './RehearsalEditNameSheet';

interface RehearsalEditNamingProps {
  flow: Naming;
}

export const RehearsalEditNaming: FC<RehearsalEditNamingProps> = ({ flow }) => {
  const { wide } = useEditor();

  if (!wide) {
    return <RehearsalEditNameSheet flow={flow} />;
  }

  return flow.editing ? <RehearsalEditNameField flow={flow} /> : null;
};
