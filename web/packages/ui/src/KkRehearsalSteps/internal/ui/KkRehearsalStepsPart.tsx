import type { FC } from 'react';
import { KkEyebrow } from '../../../KkEyebrow';

interface KkRehearsalStepsPartProps {
  title: string;
}

export const KkRehearsalStepsPart: FC<KkRehearsalStepsPartProps> = ({ title }) => (
  <KkEyebrow tone="muted" sx={{ px: 0.5, pt: 1.75, pb: 0.75 }}>
    {title}
  </KkEyebrow>
);
