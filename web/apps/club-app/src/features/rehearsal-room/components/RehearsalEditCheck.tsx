import type { StudioVideo } from '@furria/studio/studio-schemas';
import type { FC } from 'react';
import { useVideoCheck } from '../hooks/use-video-check';
import { RehearsalEditCheckPicture } from './RehearsalEditCheckPicture';
import { RehearsalEditCheckTools } from './RehearsalEditCheckTools';
import { RehearsalEditFrame } from './RehearsalEditFrame';
import { RehearsalEditStageMini } from './RehearsalEditStageMini';
import { RehearsalEditStrip } from './RehearsalEditStrip';

interface RehearsalEditCheckProps {
  video: StudioVideo;
  onLeave: () => void;
}

export const RehearsalEditCheck: FC<RehearsalEditCheckProps> = ({ video, onLeave }) => {
  const check = useVideoCheck(video, onLeave);

  const picture = (
    <RehearsalEditCheckPicture video={check.draftVideo} title={check.title} sound={check.sound} />
  );

  return (
    <RehearsalEditFrame
      picture={picture}
      mini={<RehearsalEditStageMini />}
      strip={<RehearsalEditStrip songs={null} songList={null} videos={check.strip} />}
      tools={<RehearsalEditCheckTools check={check} onCancel={onLeave} />}
    />
  );
};
