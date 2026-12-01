import type { FC, ReactNode } from 'react';
import { useEditor } from '../edit-context';
import type { EditorMode } from '../edit-mode';
import { RehearsalEditBeat } from './RehearsalEditBeat';
import { RehearsalEditCheck } from './RehearsalEditCheck';
import { RehearsalEditCrop } from './RehearsalEditCrop';
import { RehearsalEditFormation } from './RehearsalEditFormation';
import { RehearsalEditSwap } from './RehearsalEditSwap';
import { RehearsalEditTaps } from './RehearsalEditTaps';

interface RehearsalEditModeProps {
  mode: EditorMode;
  line: ReactNode;
}

export const RehearsalEditMode: FC<RehearsalEditModeProps> = ({ mode, line }) => {
  const { close } = useEditor().routes;

  switch (mode.kind) {
    case 'crop':
      return <RehearsalEditCrop key={mode.crop.song.songId} crop={mode.crop} onLeave={close} />;
    case 'check':
      return <RehearsalEditCheck key={mode.video.videoId} video={mode.video} onLeave={close} />;
    case 'beat':
      return <RehearsalEditBeat key={mode.songId} songId={mode.songId} onLeave={close} />;
    case 'swap':
      return <RehearsalEditSwap key={mode.stepId} stepId={mode.stepId} onLeave={close} />;
    case 'picture':
      return (
        <RehearsalEditFormation
          stepId={mode.picture.stepId}
          pane={mode.picture.pane}
          onLeave={close}
        />
      );
    case 'taps':
      return <RehearsalEditTaps from={mode.from} onLeave={close} />;
    case 'line':
      return line;
  }
};
