import type { SceneFactories } from '../engine/section-scene';
import type { PinModelId } from '../pin-assets';
import type { PinSectionId } from '../pin-sections';
import { ACT0_SCENES } from './act0/act0-scenes';

export type SceneChunkId = 'act0' | 'act1' | 'act2' | 'act3' | 'act45';

export const SECTION_CHUNKS: Record<PinSectionId, SceneChunkId> = {
  opening: 'act0',
  flight: 'act0',
  picture: 'act1',
  printer: 'act2',
  'hollow-handle': 'act2',
  backbone: 'act2',
  print: 'act2',
  bath: 'act3',
  saga: 'act3',
  metals: 'act3',
  colour: 'act45',
  explode: 'act45',
  universe: 'act45',
  specs: 'act45',
};

export const SECTION_MODELS: Record<PinSectionId, readonly PinModelId[]> = {
  opening: ['06', '08', '07'],
  flight: ['06'],
  picture: ['01'],
  printer: ['02'],
  'hollow-handle': ['03'],
  backbone: ['08'],
  print: ['02', '06-lod'],
  bath: ['06'],
  saga: ['06-lod'],
  metals: ['06'],
  colour: ['06'],
  explode: ['07'],
  universe: ['07'],
  specs: ['06'],
};

export const SCENE_CHUNK_LOADERS: Record<SceneChunkId, () => Promise<SceneFactories>> = {
  act0: () => Promise.resolve(ACT0_SCENES),
  act1: () => import('./act1/act1-scenes').then((chunk) => chunk.ACT1_SCENES),
  act2: () => import('./act2/act2-scenes').then((chunk) => chunk.ACT2_SCENES),
  act3: () => import('./act3/act3-scenes').then((chunk) => chunk.ACT3_SCENES),
  act45: () => import('./act45/act45-scenes').then((chunk) => chunk.ACT45_SCENES),
};
