import type { StudioVideo } from '@furria/studio/studio-schemas';
import type { FC } from 'react';
import { useEditor } from '../edit-context';
import { useVideoCheck } from '../hooks/use-video-check';
import { RehearsalEditCheckPicture } from './RehearsalEditCheckPicture';
import { RehearsalEditCheckTools } from './RehearsalEditCheckTools';
import { RehearsalEditStrip } from './RehearsalEditStrip';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';

interface RehearsalEditCheckProps {
  video: StudioVideo;
  onLeave: () => void;
}

export const RehearsalEditCheck: FC<RehearsalEditCheckProps> = ({ video, onLeave }) => {
  const { practice } = useEditor();
  const check = useVideoCheck(video, onLeave);

  return (
    <>
      <RehearsalEditCheckPicture video={check.draftVideo} title={check.title} sound={check.sound} />
      <RehearsalEditStrip songs={null} songList={null} videos={check.strip} />
      <RehearsalPracticeDock practice={practice} />
      <RehearsalEditCheckTools check={check} onCancel={onLeave} />
    </>
  );
};
