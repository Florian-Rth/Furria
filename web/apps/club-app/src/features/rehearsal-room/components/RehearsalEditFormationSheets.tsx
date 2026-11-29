import type { FC } from 'react';
import { RehearsalEditCopySheet } from './RehearsalEditCopySheet';
import { RehearsalEditFacingSheet } from './RehearsalEditFacingSheet';
import { RehearsalEditFormationMenu } from './RehearsalEditFormationMenu';
import { RehearsalEditHoldersSheet } from './RehearsalEditHoldersSheet';
import { RehearsalEditShapesSheet } from './RehearsalEditShapesSheet';

export const RehearsalEditFormationSheets: FC = () => (
  <>
    <RehearsalEditShapesSheet />
    <RehearsalEditCopySheet />
    <RehearsalEditFormationMenu />
    <RehearsalEditFacingSheet />
    <RehearsalEditHoldersSheet />
  </>
);
