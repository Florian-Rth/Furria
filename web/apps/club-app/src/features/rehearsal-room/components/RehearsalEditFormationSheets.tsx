import type { FC } from 'react';
import { RehearsalEditCopyPicker } from './RehearsalEditCopyPicker';
import { RehearsalEditFacingPicker } from './RehearsalEditFacingPicker';
import { RehearsalEditFormationMenu } from './RehearsalEditFormationMenu';
import { RehearsalEditHoldersSheet } from './RehearsalEditHoldersSheet';
import { RehearsalEditShapesPicker } from './RehearsalEditShapesPicker';

export const RehearsalEditFormationSheets: FC = () => (
  <>
    <RehearsalEditShapesPicker />
    <RehearsalEditCopyPicker />
    <RehearsalEditFormationMenu />
    <RehearsalEditFacingPicker />
    <RehearsalEditHoldersSheet />
  </>
);
