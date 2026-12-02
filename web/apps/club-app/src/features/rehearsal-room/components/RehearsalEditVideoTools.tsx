import type { StudioVideo } from '@furria/studio/studio-schemas';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import {
  DONE,
  EDITOR_TOOLS_LABEL,
  RENAME,
  VIDEO_CHECK,
  VIDEO_DELETE,
  VIDEO_PREFER,
  VIDEO_UNSELECT,
  VIDEO_UNSURE,
} from '../edit-copy';
import { useNaming } from '../hooks/use-naming';
import { useVideoTools } from '../hooks/use-video-tools';
import { RehearsalEditNaming } from './RehearsalEditNaming';

interface RehearsalEditVideoToolsProps {
  video: StudioVideo;
  onUnselect: () => void;
}

export const RehearsalEditVideoTools: FC<RehearsalEditVideoToolsProps> = ({
  video,
  onUnselect,
}) => {
  const tools = useVideoTools(video, onUnselect);
  const naming = useNaming();
  const rename = (): void => {
    naming.start({ kind: 'video', videoId: video.videoId, name: video.name });
  };
  const unsure = tools.unsure ? <KkRehearsalEditor.Fact text={VIDEO_UNSURE} tone="gold" /> : null;

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Title text={tools.title} />
        <KkRehearsalEditor.Fact text={tools.stepsText} />
        {unsure}
        <KkRehearsalEditor.Leave
          text={DONE}
          label={VIDEO_UNSELECT}
          kind="done"
          onPress={onUnselect}
        />
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="visibility"
          text={VIDEO_CHECK}
          emphasis={tools.checkEmphasis}
          disabled={tools.checkLocked}
          onPress={tools.check}
        />
        <KkRehearsalEditor.Tile
          icon="pin"
          text={VIDEO_PREFER}
          disabled={tools.preferLocked}
          onPress={tools.prefer}
        />
        <KkRehearsalEditor.Tile icon="text" text={RENAME} disabled={tools.busy} onPress={rename} />
        <KkRehearsalEditor.Tile
          icon="delete"
          text={VIDEO_DELETE}
          disabled={tools.busy}
          onPress={tools.remove}
        />
      </KkRehearsalEditor.Row>
      <RehearsalEditNaming flow={naming} />
    </KkRehearsalEditor.Tools>
  );
};
