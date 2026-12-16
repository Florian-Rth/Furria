import { Color } from 'three';
import type { SurfaceMaterial } from '../../stage/surface-material';
import type { SurfaceLook } from '../../stage/surfaces';

export interface RevealSpec {
  from: SurfaceLook;
  to: SurfaceLook;
  progress: number;
  edgeBias: number;
  noise: number;
  frequency: number;
  band: Color;
  bandWidth: number;
  soft: number;
}

export interface SweepSpec {
  position: number;
  width: number;
  amount: number;
  color: Color;
}

const PIN_LENGTH = 43;

export const createRevealSpec = (look: SurfaceLook): RevealSpec => ({
  from: look,
  to: look,
  progress: 0,
  edgeBias: 0,
  noise: 0,
  frequency: 1,
  band: new Color(0, 0, 0),
  bandWidth: 0.03,
  soft: 0.05,
});

export const createSweepSpec = (): SweepSpec => ({
  position: -100,
  width: 4,
  amount: 0,
  color: new Color(1, 1, 1),
});

export const writeReveal = (surface: SurfaceMaterial, spec: RevealSpec): void => {
  const { uniforms } = surface;
  surface.setLook(spec.from, spec.to, 0);
  uniforms.uRevealOn.value = 1;
  uniforms.uRevealProgress.value = spec.progress;
  uniforms.uRevealSoft.value = spec.soft;
  uniforms.uRevealAxis.value.set(1, 0, 0);
  uniforms.uRevealAxisScale.value = 1 / PIN_LENGTH;
  uniforms.uRevealAxisOffset.value = 0.5;
  uniforms.uRevealEdgeBias.value = spec.edgeBias;
  uniforms.uRevealNoiseAmp.value = spec.noise;
  uniforms.uRevealNoiseFreq.value = spec.frequency;
  uniforms.uBandColor.value.copy(spec.band);
  uniforms.uBandWidth.value = spec.bandWidth;
};

export const writeSweep = (surface: SurfaceMaterial, spec: SweepSpec): void => {
  const { uniforms } = surface;
  uniforms.uSweepDir.value.set(1, 0, 0);
  uniforms.uSweepPos.value = spec.position;
  uniforms.uSweepWidth.value = spec.width;
  uniforms.uSweepAmount.value = spec.amount;
  uniforms.uSweepColor.value.copy(spec.color);
};

export const sweepPositionOf = (progress: number): number => (progress - 0.5) * PIN_LENGTH;
