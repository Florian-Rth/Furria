import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC, ReactNode } from 'react';
import { CANCEL, CROP_CANCEL, DONE, EDITOR_TOOLS_LABEL, END_HERE, START_HERE } from '../edit-copy';
import { useCropReach } from '../hooks/use-crop-reach';
import type { SongCropTools } from '../hooks/use-song-crop';

interface RehearsalEditCropToolsProps {
  tools: SongCropTools;
  values?: ReactNode;
  onCancel: () => void;
}

export const RehearsalEditCropTools: FC<RehearsalEditCropToolsProps> = ({
  tools,
  values = null,
  onCancel,
}) => {
  const reach = useCropReach(tools);

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={tools.title} />
        <KkRehearsalEditor.Fact text={tools.lengthText} />
        <KkRehearsalEditor.Leave
          text={CANCEL}
          label={CROP_CANCEL}
          kind="cancel"
          onPress={onCancel}
        />
      </KkRehearsalEditor.Caption>
      {values}
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="back"
          text={START_HERE}
          disabled={reach.startLocked}
          onPress={tools.startHere}
        />
        <KkRehearsalEditor.Tile
          icon="chevron"
          text={END_HERE}
          disabled={reach.endLocked}
          onPress={tools.endHere}
        />
        <KkRehearsalEditor.Tile
          icon="check"
          text={DONE}
          emphasis="main"
          disabled={tools.committing}
          onPress={tools.done}
        />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Tools>
  );
};
