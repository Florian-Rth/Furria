import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { useVideoIntake } from '../hooks/use-video-intake';

export const RehearsalEditOverlay: FC = () => {
  const chips = useVideoIntake().map((chip) => (
    <KkRehearsalEditor.Upload
      key={chip.stage}
      text={chip.text}
      label={chip.label}
      progress={chip.progress}
      failed={chip.failed}
      onDismiss={chip.dismiss}
    />
  ));

  return <KkRehearsalEditor.Overlay>{chips}</KkRehearsalEditor.Overlay>;
};
