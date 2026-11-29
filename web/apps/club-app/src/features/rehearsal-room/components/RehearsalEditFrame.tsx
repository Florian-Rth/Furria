import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC, ReactNode } from 'react';
import { useEditor } from '../edit-context';
import { EDITOR_PANEL_LABEL } from '../edit-copy';
import { RehearsalEditLineTime } from './RehearsalEditLineTime';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

interface RehearsalEditFrameProps {
  picture: ReactNode;
  strip: ReactNode;
  tools: ReactNode;
  mini?: ReactNode;
}

export const RehearsalEditFrame: FC<RehearsalEditFrameProps> = ({
  picture,
  strip,
  tools,
  mini = null,
}) => {
  const { practice, wide } = useEditor();

  if (!wide) {
    return (
      <>
        {picture}
        {strip}
        <RehearsalPracticeDock practice={practice} />
        {tools}
      </>
    );
  }

  return (
    <>
      <KkRehearsalEditor.Main>
        {picture}
        {strip}
        <RehearsalPracticeDock practice={practice} readout={<RehearsalEditLineTime />} />
      </KkRehearsalEditor.Main>
      <KkRehearsalEditor.Panel label={EDITOR_PANEL_LABEL}>
        {mini}
        {tools}
      </KkRehearsalEditor.Panel>
    </>
  );
};
