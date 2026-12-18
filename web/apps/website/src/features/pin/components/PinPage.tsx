import type { FC } from 'react';
import { usePinPage } from '../hooks/use-pin-page';
import { PIN_COPY } from '../pin-content';
import type { PinSection } from '../pin-sections';
import { PIN_SECTIONS } from '../pin-sections';
import { PinExperience } from './PinExperience/PinExperience';
import { PinExploreLazy } from './PinExploreLazy';
import { PinFilmChrome } from './PinFilmChrome';
import type { PinSectionCopyModel } from './PinSectionCopy';
import { PinSectionCopy } from './PinSectionCopy';

const toSectionCopy = (section: PinSection): PinSectionCopyModel => ({
  id: section.id,
  layout: section.copyLayout,
  beats: PIN_COPY[section.id],
});

const sections = PIN_SECTIONS.map(toSectionCopy);

export const PinPage: FC = () => {
  const { stills, handle, film, revealed } = usePinPage();
  const explore = stills ? null : <PinExploreLazy engine={handle.engine} />;

  return (
    <PinExperience handle={handle} explore={explore} stills={stills}>
      {sections.map((section) => (
        <PinSectionCopy key={section.id} section={section} film={film} />
      ))}
      <PinFilmChrome
        film={handle.engine.film}
        snapshot={film}
        revealed={revealed}
        exploring={handle.snapshot.exploring}
        stills={stills}
      />
    </PinExperience>
  );
};
