import { STUDIO_VIDEO_ACCEPT } from '@furria/studio/studio-copy';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkScreen } from '@furria/ui/KkScreen';
import { Navigate } from '@tanstack/react-router';
import type { FC } from 'react';
import { useStudioVisit } from '@/features/act-studio/hooks/use-studio-visit';
import { ActLoadGate } from '@/features/acts/components/ActLoadGate';
import type { ActEditSearch } from '@/features/acts/schemas';
import { toScreenHelp } from '@/features/help/screen-help';
import { VIDEO_ADD } from '../edit-copy';
import { useRehearsalEditor } from '../hooks/use-rehearsal-editor';
import { EDIT_LABEL } from '../rehearsal-copy';
import { RehearsalEditBody } from './RehearsalEditBody';
import { RehearsalEditHelp } from './RehearsalEditHelp';
import { RehearsalEditMenu } from './RehearsalEditMenu';

interface RehearsalEditPageProps {
  actId: string;
  search: ActEditSearch;
}

export const RehearsalEditPage: FC<RehearsalEditPageProps> = ({ actId, search }) => {
  const editor = useRehearsalEditor(actId, search);
  const { load, source, uploads } = editor;
  useStudioVisit(load.actId);
  const help = toScreenHelp(<RehearsalEditHelp />);
  const body =
    source === null ? null : (
      <RehearsalEditBody
        key={source.actId}
        source={source}
        routes={editor.routes}
        uploads={uploads}
      />
    );
  const menu = editor.menu === null ? null : <RehearsalEditMenu menu={editor.menu} />;
  const shown =
    editor.redirectPath === null ? (
      <KkScreen
        kind="fullscreen"
        title={EDIT_LABEL}
        sceneKey={editor.sceneKey}
        origin={editor.origin}
        actions={editor.actions}
        help={help}
      >
        {body}
        {menu}
        <KkRehearsalEditor.FilePick
          label={VIDEO_ADD}
          accept={STUDIO_VIDEO_ACCEPT}
          multiple={uploads.pick.multiple}
          inputRef={uploads.pick.inputRef}
          onChosen={uploads.pick.onChosen}
        />
      </KkScreen>
    ) : (
      <Navigate to={editor.redirectPath} search={editor.originSearch} replace />
    );

  return (
    <ActLoadGate load={load} title={EDIT_LABEL} origin={editor.origin}>
      {shown}
    </ActLoadGate>
  );
};
