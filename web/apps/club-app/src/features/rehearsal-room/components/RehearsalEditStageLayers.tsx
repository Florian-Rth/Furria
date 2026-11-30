import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC, PropsWithChildren } from 'react';
import { RehearsalEditOverlay } from './RehearsalEditOverlay';

export const RehearsalEditStageLayers: FC<PropsWithChildren> = ({ children }) => (
  <>
    <KkRehearsalPractice.Layer place="main">{children}</KkRehearsalPractice.Layer>
    <RehearsalEditOverlay />
  </>
);
