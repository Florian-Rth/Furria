import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import { KkRehearsalPractice } from '@furria/ui/KkRehearsalPractice';
import type { FC } from 'react';
import { FORMATION_PICTURE_LABEL } from '../edit-copy';
import { RehearsalEditFormationStage } from './RehearsalEditFormationStage';
import { RehearsalEditOverlay } from './RehearsalEditOverlay';

export const RehearsalEditFormationPicture: FC = () => (
  <KkRehearsalEditor.Picture label={FORMATION_PICTURE_LABEL}>
    <KkRehearsalPractice.Layer place="main">
      <RehearsalEditFormationStage />
    </KkRehearsalPractice.Layer>
    <RehearsalEditOverlay />
  </KkRehearsalEditor.Picture>
);
