import type { FC, PropsWithChildren } from 'react';
import { KkEyebrow } from '../../../KkEyebrow';
import { dividedTop, LATE_RISE_MS, roomRise } from '../room-paint';

export const KkRehearsalRoomsLabel: FC<PropsWithChildren> = ({ children }) => (
  <KkEyebrow
    tone="muted"
    sx={{
      ...dividedTop,
      px: 1.75,
      pt: 1.5,
      pb: 0.25,
      color: 'text.disabled',
      ...roomRise(LATE_RISE_MS),
    }}
  >
    {children}
  </KkEyebrow>
);
