import { canPractise } from '@furria/studio/music-timeline';
import type { ActStudio } from './schemas';

export type ActStudioScreen = 'practice' | 'edit';

export type ActScreenAccess = 'open' | 'practice' | 'hub';

export const actScreenAccessOf = (
  studio: ActStudio | null,
  canEditStudio: boolean,
  screen: ActStudioScreen,
): ActScreenAccess => {
  if (studio === null) {
    return 'hub';
  }

  if (canEditStudio) {
    return 'open';
  }
  if (!canPractise(studio)) {
    return 'hub';
  }

  return screen === 'edit' ? 'practice' : 'open';
};
