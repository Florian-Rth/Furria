import type { FC } from 'react';
import type { EditorTools } from '../edit-view';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { RehearsalEditLineTools } from './RehearsalEditLineTools';
import { RehearsalEditSongTools } from './RehearsalEditSongTools';
import { RehearsalEditStepTools } from './RehearsalEditStepTools';

interface RehearsalEditToolsProps {
  tools: EditorTools;
  songs: EditorSongs;
  onOpenTaps: (fromSeconds: number) => void;
}

export const RehearsalEditTools: FC<RehearsalEditToolsProps> = ({ tools, songs, onOpenTaps }) => {
  switch (tools.kind) {
    case 'song':
      return <RehearsalEditSongTools songs={songs} selected={tools.selected} />;
    case 'step':
      return <RehearsalEditStepTools key={tools.step.stepId} step={tools.step} />;
    case 'line':
      return <RehearsalEditLineTools chain={songs.chain} onOpenTaps={onOpenTaps} />;
  }
};
