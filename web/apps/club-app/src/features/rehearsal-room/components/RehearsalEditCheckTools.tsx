import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC, ReactElement } from 'react';
import {
  EDITOR_TOOLS_LABEL,
  VIDEO_CHECK_CANCEL,
  VIDEO_FITS,
  VIDEO_FROM_START,
  VIDEO_NUDGES_LABEL,
  VIDEO_SOUND,
  VIDEO_SOUND_ON,
  VIDEO_START_LABEL,
  VIDEO_STARTS_HERE,
  VIDEO_UNSURE,
} from '../edit-copy';
import type { VideoCheck, VideoCheckNudge } from '../hooks/use-video-check';

interface RehearsalEditCheckToolsProps {
  check: VideoCheck;
  onCancel: () => void;
}

const nudgeOf = (nudge: VideoCheckNudge): ReactElement => (
  <KkRehearsalEditor.Nudge
    key={nudge.key}
    text={nudge.text}
    label={nudge.label}
    disabled={false}
    onPress={nudge.press}
  />
);

export const RehearsalEditCheckTools: FC<RehearsalEditCheckToolsProps> = ({ check, onCancel }) => {
  const unsure = check.unsure ? <KkRehearsalEditor.Fact text={VIDEO_UNSURE} tone="gold" /> : null;
  const sound = check.sound ? <KkRehearsalEditor.Fact text={VIDEO_SOUND_ON} tone="blue" /> : null;
  const earlier = check.earlier.map(nudgeOf);
  const later = check.later.map(nudgeOf);

  return (
    <KkRehearsalEditor.Tools label={EDITOR_TOOLS_LABEL}>
      <KkRehearsalEditor.Caption>
        <KkRehearsalEditor.Close label={VIDEO_CHECK_CANCEL} onPress={onCancel} />
        <KkRehearsalEditor.Title text={check.title} />
        <KkRehearsalEditor.Fact text={check.stepsText} />
        {unsure}
        {sound}
      </KkRehearsalEditor.Caption>
      <KkRehearsalEditor.Nudges label={VIDEO_NUDGES_LABEL}>
        {earlier}
        <KkRehearsalEditor.Value label={VIDEO_START_LABEL} value={check.startText} active />
        {later}
      </KkRehearsalEditor.Nudges>
      <KkRehearsalEditor.Row>
        <KkRehearsalEditor.Tile
          icon="stepStart"
          text={VIDEO_STARTS_HERE}
          onPress={check.startHere}
        />
        <KkRehearsalEditor.Tile icon="replay" text={VIDEO_FROM_START} onPress={check.fromStart} />
        <KkRehearsalEditor.Tile icon="sound" text={VIDEO_SOUND} onPress={check.toggleSound} />
        <KkRehearsalEditor.Tile
          icon="check"
          text={VIDEO_FITS}
          emphasis="main"
          onPress={check.fits}
        />
      </KkRehearsalEditor.Row>
    </KkRehearsalEditor.Tools>
  );
};
