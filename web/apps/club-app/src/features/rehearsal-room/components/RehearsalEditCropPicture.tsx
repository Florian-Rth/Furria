import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC, ReactElement } from 'react';
import { useEditor } from '../edit-context';
import {
  CROP_PANEL_LABEL,
  CROP_PICTURE_LABEL,
  CROP_READOUT_LABEL,
  CUT_END,
  CUT_LENGTH,
  CUT_START,
  edgeSwitchLabelOf,
  edgeTextOf,
  NUDGES_LABEL,
} from '../edit-copy';
import type { CropNudge, SongCropTools } from '../hooks/use-song-crop';
import { RehearsalEditCropClock } from './RehearsalEditCropClock';
import { RehearsalEditOverlay } from './RehearsalEditOverlay';

interface RehearsalEditCropPictureProps {
  tools: SongCropTools;
}

const nudgeOf = (nudge: CropNudge): ReactElement => (
  <KkRehearsalEditor.Nudge
    key={nudge.key}
    text={nudge.text}
    label={nudge.label}
    disabled={nudge.disabled}
    onPress={nudge.press}
  />
);

export const RehearsalEditCropPicture: FC<RehearsalEditCropPictureProps> = ({ tools }) => {
  const { playback } = useEditor();
  const losing =
    tools.losingNote === null ? null : (
      <KkRehearsalEditor.Note text={tools.losingNote} tone="gold" />
    );
  const earlier = tools.earlier.map(nudgeOf);
  const later = tools.later.map(nudgeOf);
  const edgeText = edgeTextOf(tools.edge);
  const edgeLabel = edgeSwitchLabelOf(tools.edge);
  const startActive = tools.edge === 'start';
  const endActive = tools.edge === 'end';

  return (
    <KkRehearsalEditor.Picture label={CROP_PICTURE_LABEL}>
      <KkRehearsalEditor.Crop label={CROP_PANEL_LABEL}>
        <RehearsalEditCropClock player={playback.player} />
        <KkRehearsalEditor.Readout label={CROP_READOUT_LABEL}>
          <KkRehearsalEditor.Value label={CUT_START} value={tools.startText} active={startActive} />
          <KkRehearsalEditor.Value label={CUT_END} value={tools.endText} active={endActive} />
          <KkRehearsalEditor.Value label={CUT_LENGTH} value={tools.lengthText} />
        </KkRehearsalEditor.Readout>
        {losing}
        <KkRehearsalEditor.Nudges label={NUDGES_LABEL}>
          {earlier}
          <KkRehearsalEditor.Edge text={edgeText} label={edgeLabel} onPress={tools.switchEdge} />
          {later}
        </KkRehearsalEditor.Nudges>
      </KkRehearsalEditor.Crop>
      <RehearsalEditOverlay />
    </KkRehearsalEditor.Picture>
  );
};
