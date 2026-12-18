import type { FC } from 'react';
import type { PinFilmSnapshot } from '../engine/film/film-store';
import type { PinBeat } from '../pin-content';
import { filmCopyOf } from '../pin-film-copy';
import type { PinCopyLayout, PinSectionId } from '../pin-sections';
import { PinBeatView } from './PinBeatView';
import { PinExperience } from './PinExperience/PinExperience';
import { PinPlayer } from './PinPlayer/PinPlayer';

export interface PinSectionCopyModel {
  id: PinSectionId;
  layout: PinCopyLayout;
  beats: readonly PinBeat[];
}

interface PinSectionCopyProps {
  section: PinSectionCopyModel;
  film: PinFilmSnapshot;
}

export const PinSectionCopy: FC<PinSectionCopyProps> = ({ section, film }) => {
  const beats = section.beats.map((beat, index) => ({ beat, key: `${section.id}-${index}` }));
  const filmCopy = filmCopyOf(film, section.id);
  const overlay =
    filmCopy === null ? null : <PinPlayer.StoryCard key={filmCopy.key} card={filmCopy.card} />;

  return (
    <PinExperience.Section id={section.id}>
      <PinExperience.CopySlot layout={section.layout} overlay={overlay}>
        {beats.map((entry) => (
          <PinBeatView key={entry.key} beat={entry.beat} />
        ))}
      </PinExperience.CopySlot>
    </PinExperience.Section>
  );
};
