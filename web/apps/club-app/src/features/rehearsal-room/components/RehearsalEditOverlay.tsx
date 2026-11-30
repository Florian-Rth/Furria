import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { VIDEO_UPLOAD_DISMISS, VIDEO_UPLOAD_LABEL } from '../edit-copy';
import { uploadsChipOf } from '../edit-view';

export const RehearsalEditOverlay: FC = () => {
  const { uploads } = useEditor();
  const chip = uploadsChipOf(uploads.rows);
  const uploading =
    chip === null ? null : (
      <KkRehearsalEditor.Upload
        text={chip.text}
        label={chip.failed ? VIDEO_UPLOAD_DISMISS : VIDEO_UPLOAD_LABEL}
        failed={chip.failed}
        onDismiss={uploads.dismiss}
      />
    );

  return <KkRehearsalEditor.Overlay>{uploading}</KkRehearsalEditor.Overlay>;
};
