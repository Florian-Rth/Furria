import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { CROP_CANCEL, DONE, EDITOR_TOOLS_LABEL, END_HERE, START_HERE } from '../edit-copy';
import { useCropReach } from '../hooks/use-crop-reach';
import type { SongCropTools } from '../hooks/use-song-crop';

interface RehearsalEditCropToolsProps {
  tools: SongCropTools;
  onCancel: () => void;
}

export const RehearsalEditCropTools: FC<RehearsalEditCropToolsProps> = ({ tools, onCancel }) => {
  const reach = useCropReach(tools);

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Close label={CROP_CANCEL} onPress={onCancel} />
        <KkRehearsalEditor.Title text={tools.title} />
        <KkRehearsalEditor.Fact text={tools.lengthText} />
      </KkRehearsalEditor.Caption>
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
