import type { FC } from 'react';
import type { EditorTools } from '../edit-view';
import type { EditorSongs } from '../hooks/use-editor-songs';
import type { EditorLoose } from '../hooks/use-loose-steps';
import type { SongIntake } from '../hooks/use-song-intake';
import type { SongReplacement } from '../hooks/use-song-replacement';
import { RehearsalEditEndTools } from './RehearsalEditEndTools';
import { RehearsalEditLineTools } from './RehearsalEditLineTools';
import { RehearsalEditLooseTools } from './RehearsalEditLooseTools';
import { RehearsalEditReplaceTools } from './RehearsalEditReplaceTools';
import { RehearsalEditSongTools } from './RehearsalEditSongTools';
import { RehearsalEditStepTools } from './RehearsalEditStepTools';
import { RehearsalEditUploadTools } from './RehearsalEditUploadTools';
import { RehearsalEditWaitTools } from './RehearsalEditWaitTools';

interface RehearsalEditToolsProps {
  tools: EditorTools;
  songs: EditorSongs;
  intake: SongIntake;
  replacement: SongReplacement;
  loose: EditorLoose;
}

export const RehearsalEditTools: FC<RehearsalEditToolsProps> = ({
  tools,
  songs,
  intake,
  replacement,
  loose,
}) => {
  switch (tools.kind) {
    case 'waiting':
      return <RehearsalEditWaitTools name={tools.waiting.name} onLeave={tools.waiting.onLeave} />;
    case 'replace':
      return <RehearsalEditReplaceTools replacement={replacement} active={tools.active} />;
    case 'uploads':
      return <RehearsalEditUploadTools caption={tools.caption} onDismiss={intake.files.dismiss} />;
    case 'loose':
      return <RehearsalEditLooseTools loose={loose} caption={tools.caption} />;
    case 'song':
      return (
        <RehearsalEditSongTools
          songs={songs}
          selected={tools.selected}
          onReplace={replacement.start}
        />
      );
    case 'end':
      return <RehearsalEditEndTools intake={intake} empty={tools.empty} />;
    case 'step':
      return <RehearsalEditStepTools key={tools.step.stepId} step={tools.step} />;
    case 'line':
      return <RehearsalEditLineTools chain={songs.chain} />;
  }
};
