import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { EDITOR_TOOLS_LABEL, UPLOAD_DISMISS } from '../edit-copy';
import type { UploadsCaption } from '../edit-view';

interface RehearsalEditUploadToolsProps {
  caption: UploadsCaption;
  onDismiss: () => void;
}

export const RehearsalEditUploadTools: FC<RehearsalEditUploadToolsProps> = ({
  caption,
  onDismiss,
}) => {
  const close = caption.failed ? (
    <KkRehearsalEditor.Leave
      text={UPLOAD_DISMISS}
      label={UPLOAD_DISMISS}
      kind="cancel"
      onPress={onDismiss}
    />
  ) : null;

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={caption.title} number={null} />
        <KkRehearsalEditor.Fact text={caption.fact} />
        {close}
      </KkRehearsalEditor.Caption>
    </KkRehearsalEditor.Tools>
  );
};
