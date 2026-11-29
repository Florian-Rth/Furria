import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC, PropsWithChildren } from 'react';
import { RehearsalEditOverlay } from './RehearsalEditOverlay';

interface RehearsalEditStagePictureProps extends PropsWithChildren {
  label: string;
}

export const RehearsalEditStagePicture: FC<RehearsalEditStagePictureProps> = ({
  label,
  children,
}) => (
  <KkRehearsalEditor.Picture label={label}>
    <KkRehearsalPractice.Layer place="main">{children}</KkRehearsalPractice.Layer>
    <RehearsalEditOverlay />
  </KkRehearsalEditor.Picture>
);
