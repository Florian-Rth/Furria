import type { FC } from 'react';
import { uploadsCaptionOf } from '../edit-view';
import type { WaitingSong } from '../hooks/use-crop-route';
import type { EditorSongs } from '../hooks/use-editor-songs';
import { useAtMusicEnd } from '../hooks/use-music-end';
import type { SongIntake } from '../hooks/use-song-intake';
import type { SongReplacement } from '../hooks/use-song-replacement';
import { RehearsalEditEndTools } from './RehearsalEditEndTools';
import { RehearsalEditLineTools } from './RehearsalEditLineTools';
import { RehearsalEditReplaceTools } from './RehearsalEditReplaceTools';
import { RehearsalEditSongTools } from './RehearsalEditSongTools';
import { RehearsalEditUploadTools } from './RehearsalEditUploadTools';
import { RehearsalEditWaitTools } from './RehearsalEditWaitTools';

interface RehearsalEditToolsProps {
  songs: EditorSongs;
  intake: SongIntake;
  replacement: SongReplacement;
  waiting: WaitingSong | null;
}

export const RehearsalEditTools: FC<RehearsalEditToolsProps> = ({
  songs,
  intake,
  replacement,
  waiting,
}) => {
  const atEnd = useAtMusicEnd();
  const uploads = uploadsCaptionOf(intake.files.rows);
  const { selected, chain } = songs;
  const empty = chain.length === 0;

  if (waiting !== null) {
    return <RehearsalEditWaitTools name={waiting.name} onLeave={waiting.onLeave} />;
  }
  if (replacement.active !== null) {
    return <RehearsalEditReplaceTools replacement={replacement} active={replacement.active} />;
  }
  if (uploads !== null) {
    return <RehearsalEditUploadTools caption={uploads} onDismiss={intake.files.dismiss} />;
  }
  if (selected !== null) {
    return (
      <RehearsalEditSongTools songs={songs} selected={selected} onReplace={replacement.start} />
    );
  }
  if (atEnd) {
    return <RehearsalEditEndTools intake={intake} empty={empty} />;
  }

  return <RehearsalEditLineTools chain={chain} />;
};
