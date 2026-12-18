import workbenchUrl from './assets/models/01_workbench_may.glb?url';
import finalPinUrl from './assets/models/06_final_pin.glb?url';
import finalPinLodUrl from './assets/models/06_final_pin_lod.glb?url';
import partsUrl from './assets/models/07_final_83_parts.glb?url';
import reinforcementUrl from './assets/models/08_final_hidden_reinforcement.glb?url';

export const PIN_MODEL_IDS = ['01', '06', '06-lod', '07', '08'] as const;

export type PinModelId = (typeof PIN_MODEL_IDS)[number];

export const PIN_MODEL_URLS: Record<PinModelId, string> = {
  '01': workbenchUrl,
  '06': finalPinUrl,
  '06-lod': finalPinLodUrl,
  '07': partsUrl,
  '08': reinforcementUrl,
};

export const PIN_HERO_MODELS: readonly PinModelId[] = ['06', '08'];
