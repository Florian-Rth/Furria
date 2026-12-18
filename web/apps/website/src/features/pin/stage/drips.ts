import type { IUniform } from 'three';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Points,
  ShaderMaterial,
  Sphere,
  Vector3,
} from 'three';

interface DripUniforms {
  [name: string]: IUniform<Color | Vector3 | number>;
  uTime: IUniform<number>;
  uAmount: IUniform<number>;
  uColor: IUniform<Color>;
  uTip: IUniform<Vector3>;
  uSpan: IUniform<Vector3>;
  uSize: IUniform<number>;
  uViewHeight: IUniform<number>;
  uFall: IUniform<number>;
}

export interface Drips {
  points: Points;
  uniforms: DripUniforms;
  dispose: () => void;
}

const VERTEX = `
attribute vec4 aSeed;
uniform float uTime;
uniform float uAmount;
uniform vec3 uTip;
uniform vec3 uSpan;
uniform float uSize;
uniform float uViewHeight;
uniform float uFall;
varying float vAlpha;
void main() {
  float rate = 0.35 + 0.5 * aSeed.y;
  float phase = fract(uTime * rate + aSeed.x * 7.0);
  float hang = 0.45;
  float drop = max(phase - hang, 0.0) / (1.0 - hang);
  vec3 start = uTip + (aSeed.zwx - 0.5) * uSpan;
  vec3 world = start - vec3(0.0, uFall * drop * drop, 0.0);
  float swell = smoothstep(0.0, hang, phase);
  float shown = step(fract(aSeed.w * 13.0 + floor(uTime * rate + aSeed.x * 7.0) * 0.37), uAmount);
  vAlpha = shown * mix(swell, 1.0 - drop, step(hang, phase)) * min(uAmount * 2.0, 1.0);
  vec4 view = viewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * view;
  float size = uSize * (0.6 + 0.4 * swell) * (1.0 + 0.6 * drop);
  gl_PointSize = max(size * projectionMatrix[1][1] * uViewHeight * 0.5 / max(-view.z, 0.001), 1.5);
}
`;

const FRAGMENT = `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = dot(p, p);
  float body = smoothstep(1.0, 0.55, r);
  float spark = exp(-dot(p - vec2(-0.3, -0.3), p - vec2(-0.3, -0.3)) * 18.0);
  vec3 colour = uColor * body * 0.7 + vec3(1.4) * spark;
  gl_FragColor = vec4(colour * vAlpha, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const seeded = (count: number, seed: number): Float32Array => {
  let state = seed >>> 0;
  const seeds = new Float32Array(count * 4);
  for (let index = 0; index < seeds.length; index += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    seeds[index] = state / 4294967296;
  }
  return seeds;
};

export const createDrips = (count: number, seed: number): Drips => {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('aSeed', new BufferAttribute(seeded(count, seed), 4));
  geometry.boundingSphere = new Sphere(new Vector3(), 1e5);
  const uniforms: DripUniforms = {
    uTime: { value: 0 },
    uAmount: { value: 0 },
    uColor: { value: new Color(1, 1, 1) },
    uTip: { value: new Vector3() },
    uSpan: { value: new Vector3(6, 1, 3) },
    uSize: { value: 1 },
    uViewHeight: { value: 1000 },
    uFall: { value: 90 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 6;
  return {
    points,
    uniforms,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
};
