import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { usePracticeScreen } from '../hooks/use-practice-screen';
import type { PracticeMenu, PracticeSource } from '../hooks/use-rehearsal-practice';
import { PRACTICE_SCREEN_LABEL } from '../practice-copy';
import { RehearsalPracticeDock } from './RehearsalPracticeDock';
import { RehearsalPracticeLine } from './RehearsalPracticeLine';
import { RehearsalPracticeMenu } from './RehearsalPracticeMenu';
import { RehearsalPracticePicture } from './RehearsalPracticePicture';
import { RehearsalPracticeStrip } from './RehearsalPracticeStrip';

interface RehearsalPracticeBodyProps {
  source: PracticeSource;
  title: string;
  menu: PracticeMenu;
}

export const RehearsalPracticeBody: FC<RehearsalPracticeBodyProps> = ({ source, title, menu }) => {
  const { studio, playback, practice, video, fullscreen } = usePracticeScreen(source);

  return (
    <>
      <KkRehearsalPractice label={PRACTICE_SCREEN_LABEL}>
        <RehearsalPracticePicture
          title={title}
          studio={studio}
          playback={playback}
          practice={practice}
          video={video}
          fullscreen={fullscreen}
        />
        <RehearsalPracticeLine playback={playback} practice={practice} />
        <RehearsalPracticeStrip studio={studio} playback={playback} practice={practice} />
        <RehearsalPracticeDock practice={practice} />
      </KkRehearsalPractice>
      <RehearsalPracticeMenu video={video} fullscreen={fullscreen} menu={menu} />
    </>
  );
};
