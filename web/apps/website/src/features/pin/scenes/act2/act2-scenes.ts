import type { SceneFactories } from '../../engine/section-scene';
import { createBackboneScene } from './backbone-scene';
import { createHollowHandleScene } from './hollow-handle-scene';
import { createPrintScene } from './print-scene';
import { createPrinterScene } from './printer-scene';

export const ACT2_SCENES: SceneFactories = {
  printer: createPrinterScene,
  'hollow-handle': createHollowHandleScene,
  backbone: createBackboneScene,
  print: createPrintScene,
};
