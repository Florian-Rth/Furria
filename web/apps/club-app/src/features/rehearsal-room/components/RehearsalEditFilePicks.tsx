import { STUDIO_SONG_ACCEPT } from '@furria/studio/studio-copy';
import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { ADD_SONG, REPLACE } from '../edit-copy';
import type { SongIntake } from '../hooks/use-song-intake';
import type { SongReplacement } from '../hooks/use-song-replacement';

interface RehearsalEditFilePicksProps {
  intake: SongIntake;
  replacement: SongReplacement;
}

export const RehearsalEditFilePicks: FC<RehearsalEditFilePicksProps> = ({
  intake,
  replacement,
}) => {
  const adding = intake.files.pick;
  const replacing = replacement.files.pick;

  return (
    <>
      <KkRehearsalEditor.FilePick
        label={ADD_SONG}
        accept={STUDIO_SONG_ACCEPT}
        multiple={adding.multiple}
        inputRef={adding.inputRef}
        onChosen={adding.onChosen}
      />
      <KkRehearsalEditor.FilePick
        label={REPLACE}
        accept={STUDIO_SONG_ACCEPT}
        multiple={replacing.multiple}
        inputRef={replacing.inputRef}
        onChosen={replacing.onChosen}
      />
    </>
  );
};
