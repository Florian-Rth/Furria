import type { FC } from 'react';
import type { PinBeat } from '../pin-content';
import type { PinCopyLayout, PinSectionId } from '../pin-sections';
import { PinBeatView } from './PinBeatView';
import { PinExperience } from './PinExperience/PinExperience';

export interface PinSectionCopyModel {
  id: PinSectionId;
  lengthInScreens: number;
  layout: PinCopyLayout;
  beats: readonly PinBeat[];
}

const SCROLL_CUE_SX = { mt: 4 };

interface PinSectionCopyProps {
  section: PinSectionCopyModel;
  ready: boolean;
}

export const PinSectionCopy: FC<PinSectionCopyProps> = ({ section, ready }) => {
  const beats = section.beats.map((beat, index) => ({ beat, key: `${section.id}-${index}` }));
  const opening = section.id === 'opening';
  const scrollCue = opening ? <PinExperience.ScrollCue ready={ready} sx={SCROLL_CUE_SX} /> : null;

  return (
    <PinExperience.Section id={section.id} lengthInScreens={section.lengthInScreens}>
      <PinExperience.CopySlot layout={section.layout} footer={scrollCue}>
        {beats.map((entry) => (
          <PinBeatView key={entry.key} beat={entry.beat} />
        ))}
      </PinExperience.CopySlot>
    </PinExperience.Section>
  );
};
