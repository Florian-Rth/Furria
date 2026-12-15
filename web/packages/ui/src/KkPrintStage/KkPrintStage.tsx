import { KkPrintStageOverlay } from './internal/layout/KkPrintStageOverlay';
import { KkPrintStageRoot } from './internal/layout/KkPrintStageRoot';
import { KkPrintStageArea } from './internal/ui/KkPrintStageArea';
import { KkPrintStagePicture } from './internal/ui/KkPrintStagePicture';
import { KkPrintStageSides } from './internal/ui/KkPrintStageSides';

export const KkPrintStage = Object.assign(KkPrintStageRoot, {
  Picture: KkPrintStagePicture,
  Overlay: KkPrintStageOverlay,
  Area: KkPrintStageArea,
  Sides: KkPrintStageSides,
});
