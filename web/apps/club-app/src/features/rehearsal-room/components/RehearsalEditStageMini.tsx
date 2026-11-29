import { KkRehearsalEditor } from '@furria/ui/KkRehearsalEditor';
import type { FC } from 'react';
import { MINI_PICTURE_LABEL } from '../edit-copy';
import { RehearsalEditStageLayer } from './RehearsalEditStageLayer';

export const RehearsalEditStageMini: FC = () => (
  <KkRehearsalEditor.Mini label={MINI_PICTURE_LABEL}>
    <RehearsalEditStageLayer place="main" />
  </KkRehearsalEditor.Mini>
);
