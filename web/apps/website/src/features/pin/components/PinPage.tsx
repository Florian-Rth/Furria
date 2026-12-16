import type { FC } from 'react';
import { usePinPage } from '../hooks/use-pin-page';
import { PIN_COPY } from '../pin-content';
import type { PinSection } from '../pin-sections';
import { PIN_SECTIONS } from '../pin-sections';
import { PinExperience } from './PinExperience/PinExperience';
import { PinExploreLazy } from './PinExploreLazy';
import { PinFallbackStory } from './PinFallbackStory';
import type { PinSectionCopyModel } from './PinSectionCopy';
import { PinSectionCopy } from './PinSectionCopy';
import { PinSpecsSection } from './PinSpecsSection';

const toSectionCopy = (section: PinSection): PinSectionCopyModel => ({
  id: section.id,
  lengthInScreens: section.lengthInScreens,
  layout: section.copyLayout,
  beats: PIN_COPY[section.id],
});

const sections = PIN_SECTIONS.filter((section) => section.copyLayout !== 'flow').map(toSectionCopy);

export const PinPage: FC = () => {
  const { mode, handle } = usePinPage();
  const ready = handle.snapshot.phase === 'ready';

  if (mode === 'fallback') {
    return <PinFallbackStory resumeAt={handle.snapshot.resumeAt} />;
  }

  return (
    <PinExperience handle={handle} explore={<PinExploreLazy engine={handle.engine} />}>
      {sections.map((section) => (
        <PinSectionCopy key={section.id} section={section} ready={ready} />
      ))}
      <PinSpecsSection engine={handle.engine} />
    </PinExperience>
  );
};
