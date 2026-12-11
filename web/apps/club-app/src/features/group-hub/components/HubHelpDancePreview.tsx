import { KkRehearsalRooms } from '@furria/ui/KkRehearsalRooms';
import type { FC } from 'react';
import { BETA_BADGE, ROOMS_LABEL } from '../hub-dances-copy';

const SAMPLE_NAME = 'Prinzengarde';
const SAMPLE_FACT = 'Platz 7 · 14 Schritte · 3 Videos';

export const HubHelpDancePreview: FC = () => (
  <KkRehearsalRooms label={ROOMS_LABEL}>
    <KkRehearsalRooms.Room
      eyebrow={ROOMS_LABEL}
      badge={BETA_BADGE}
      name={SAMPLE_NAME}
      fact={SAMPLE_FACT}
      holdsSpot
    />
  </KkRehearsalRooms>
);
