import { KkRehearsalRooms } from '@furria/ui/KkRehearsalRooms';
import type { FC } from 'react';
import { BETA_BADGE, ROOMS_LABEL, toRoomEyebrow } from '../hub-dances-copy';

const SAMPLE_SESSION_YEAR = 2026;
const SAMPLE_EYEBROW = toRoomEyebrow(SAMPLE_SESSION_YEAR);
const SAMPLE_NAME = 'Gardemarsch';
const SAMPLE_FACT = 'Platz 7 · 14 Schritte · 3 Videos';

export const HubHelpDancePreview: FC = () => (
  <KkRehearsalRooms label={ROOMS_LABEL}>
    <KkRehearsalRooms.Room
      eyebrow={SAMPLE_EYEBROW}
      badge={BETA_BADGE}
      name={SAMPLE_NAME}
      fact={SAMPLE_FACT}
      holdsSpot
    />
  </KkRehearsalRooms>
);
