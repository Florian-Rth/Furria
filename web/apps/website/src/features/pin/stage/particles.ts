import type { IUniform } from 'three';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Matrix4,
  Points,
  ShaderMaterial,
  Sphere,
  Vector3,
} from 'three';

export const PARTICLE_MODES = { stream: 0, bubbles: 1, dust: 2, glints: 3 } as const;

export type ParticleMode = keyof typeof PARTICLE_MODES;

export const MAX_TARGETS = 16;

interface ParticleUniforms {
  [name: string]: IUniform<Color | Matrix4 | Vector3 | readonly Vector3[] | number[] | number>;
  uMode: IUniform<number>;
  uTime: IUniform<number>;
  uColor: IUniform<Color>;
  uHot: IUniform<Color>;
  uOpacity: IUniform<number>;
  uSize: IUniform<number>;
  uViewHeight: IUniform<number>;
  uPinMatrix: IUniform<Matrix4>;
  uSource: IUniform<Vector3>;
  uSourceSize: IUniform<Vector3>;
  uTargets: IUniform<Vector3[]>;
  uTargetAlive: IUniform<number[]>;
  uSlotCount: IUniform<number>;
  uCrowdSlots: IUniform<number>;
  uCrowd: IUniform<number>;
  uSpeed: IUniform<number>;
  uMurk: IUniform<number>;
  uSettle: IUniform<number>;
  uCentre: IUniform<Vector3>;
  uSpread: IUniform<Vector3>;
  uLight: IUniform<Vector3>;
  uSweepDir: IUniform<Vector3>;
  uSweepPos: IUniform<number>;
  uSweepWidth: IUniform<number>;
}

export interface ParticleSystem {
  points: Points;
  uniforms: ParticleUniforms;
  setTargets: (offsets: readonly Vector3[], alive: readonly number[], count: number) => void;
  dispose: () => void;
}

import type { SurfaceSamples } from './surface-samples';

const VERTEX = `
uniform float uMode;
uniform float uTime;
uniform float uSize;
uniform float uOpacity;
uniform float uViewHeight;
uniform mat4 uPinMatrix;
uniform vec3 uSource;
uniform vec3 uSourceSize;
uniform vec3 uTargets[${MAX_TARGETS}];
uniform float uTargetAlive[${MAX_TARGETS}];
uniform float uSlotCount;
uniform float uCrowdSlots;
uniform float uCrowd;
uniform float uSpeed;
uniform float uMurk;
uniform float uSettle;
uniform vec3 uCentre;
uniform vec3 uSpread;
uniform vec3 uLight;
uniform vec3 uSweepDir;
uniform float uSweepPos;
uniform float uSweepWidth;
attribute vec4 aSeed;
attribute vec3 aTip;
attribute vec3 aNormal;
varying float vAlpha;
varying float vHeat;
varying float vSoft;

void main() {
  vec3 world;
  float alpha = 1.0;
  float size = uSize;
  float heat = 0.0;
  float soft = 0.0;
  if (uMode < 0.5) {
    float phase = fract(uTime * uSpeed * (0.55 + 0.9 * aSeed.z) + aSeed.x * 13.0);
    float slotIndex = mod(floor(aSeed.w * 97.0), max(uSlotCount, 1.0));
    int slot = int(slotIndex);
    float front = 1.0 - step(uCrowdSlots, slotIndex);
    vec3 tipSeed = fract(aTip * 0.173 + slotIndex * 0.37 + 0.11);
    vec3 wander = mix(aSeed.yzw, tipSeed, uCrowd);
    vec3 start = uSource + (mix(aSeed.yzw, 0.35 + 0.3 * tipSeed, uCrowd) - 0.5) * uSourceSize;
    vec3 surface = mix(position, aTip, uCrowd);
    vec3 target = (uPinMatrix * vec4(surface, 1.0)).xyz + uTargets[slot];
    float bend = sin(phase * 3.14159);
    vec3 path = mix(start, target, phase);
    path += vec3(0.0, (wander.x - 0.5) * 20.0, (wander.y - 0.5) * 16.0) * bend;
    path += vec3(
      sin(uTime * 1.3 + aSeed.x * 40.0),
      cos(uTime * 1.1 + aSeed.y * 37.0),
      sin(uTime * 0.9 + aSeed.z * 29.0)
    ) * 0.7 * bend * (1.0 - 0.9 * uCrowd);
    vec3 fog = uCentre + (aSeed.xyz - 0.5) * uSpread
      + vec3(sin(uTime * 0.21 + aSeed.w * 50.0), sin(uTime * 0.17 + aSeed.x * 31.0), 0.0) * 3.0;
    path = mix(path, fog, uMurk);
    path.y -= uSettle * (25.0 + 70.0 * aSeed.y);
    alpha = mix(smoothstep(0.0, 0.12, phase) * (1.0 - smoothstep(0.88, 1.0, phase)), 0.5, uMurk);
    alpha *= 1.0 - uSettle;
    alpha *= uTargetAlive[slot];
    alpha *= mix(1.0, front * 1.8, uCrowd * (1.0 - uMurk));
    heat = uCrowd * front * smoothstep(0.35, 1.0, phase);
    size = uSize * (0.6 + 0.8 * aSeed.w) * (1.0 + 0.5 * heat);
    world = path;
  } else if (uMode < 1.5) {
    float rise = fract(uTime * uSpeed * (0.5 + aSeed.y) + aSeed.w);
    world = uCentre + vec3((aSeed.x - 0.5) * uSpread.x, (rise - 0.5) * uSpread.y, (aSeed.z - 0.5) * uSpread.z);
    world.x += sin(uTime * 2.1 + aSeed.x * 40.0 + rise * 9.0) * 0.6;
    world.z += cos(uTime * 1.7 + aSeed.y * 31.0 + rise * 7.0) * 0.5;
    alpha = 0.35 * smoothstep(0.0, 0.1, rise) * (1.0 - smoothstep(0.8, 1.0, rise));
    size = uSize * (0.3 + 0.9 * aSeed.z * aSeed.z);
  } else if (uMode < 2.5) {
    vec3 drift = vec3(
      sin(uTime * 0.11 + aSeed.x * 30.0),
      sin(uTime * 0.07 + aSeed.y * 30.0),
      sin(uTime * 0.09 + aSeed.z * 30.0)
    );
    world = uCentre + (aSeed.xyz - 0.5) * uSpread + drift * 5.0;
    world.y -= fract(uTime * 0.012 + aSeed.w) * 8.0;
    alpha = (0.3 + 0.7 * pow(0.5 + 0.5 * sin(uTime * (0.8 + aSeed.w * 1.6) + aSeed.x * 50.0), 3.0))
      * (0.3 + 1.4 * aSeed.z * aSeed.z);
    size = uSize * (0.6 + 0.7 * aSeed.w);
    soft = step(0.94, aSeed.y);
    size *= 1.0 + 1.6 * soft;
    alpha *= 1.0 - 0.75 * soft;
  } else {
    world = (uPinMatrix * vec4(position, 1.0)).xyz;
    vec3 normal = normalize(mat3(uPinMatrix) * aNormal);
    vec3 toEye = normalize(cameraPosition - world);
    vec3 reflected = reflect(-toEye, normal);
    float spec = pow(max(dot(reflected, uLight), 0.0), 20.0);
    float along = dot(position, uSweepDir) - uSweepPos;
    float gate = exp(-along * along / (uSweepWidth * uSweepWidth));
    float facing = smoothstep(0.0, 0.2, dot(normal, toEye));
    alpha = gate * facing * (0.3 + 2.4 * spec) * (0.55 + 0.45 * aSeed.x);
    size = uSize * (0.6 + 2.4 * min(alpha, 1.4));
    world += toEye * 0.5;
  }
  vec4 viewPosition = viewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * viewPosition;
  float pixels = size * projectionMatrix[1][1] * uViewHeight * 0.5 / max(-viewPosition.z, 0.001);
  vAlpha = alpha * uOpacity * min(1.0, pixels / 1.5);
  vHeat = heat;
  vSoft = soft;
  gl_PointSize = max(pixels, 1.5);
}
`;

const FRAGMENT = `
uniform float uMode;
uniform vec3 uColor;
uniform vec3 uHot;
varying float vAlpha;
varying float vHeat;
varying float vSoft;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r = length(p);
  float shape;
  if (uMode < 0.5) {
    shape = exp(-r * r * 5.0) * (1.0 - smoothstep(0.8, 1.0, r));
  } else if (uMode < 1.5) {
    float body = exp(-r * r * 2.5) * 0.22;
    float rim = smoothstep(0.55, 0.9, r) * (1.0 - smoothstep(0.9, 1.0, r)) * 0.4;
    vec2 spotAt = p + vec2(0.34, 0.36);
    float spot = exp(-dot(spotAt, spotAt) * 70.0);
    shape = body + rim + spot;
  } else if (uMode < 2.5) {
    float point = exp(-r * r * 5.0) * (1.0 - smoothstep(0.8, 1.0, r));
    float disc = (1.0 - smoothstep(0.72, 1.0, r)) * (0.55 + 0.45 * smoothstep(0.4, 0.95, r));
    shape = mix(point, disc, vSoft);
  } else {
    float rays = exp(-abs(p.x) * 14.0) * (1.0 - abs(p.y)) + exp(-abs(p.y) * 14.0) * (1.0 - abs(p.x));
    shape = (rays + exp(-r * r * 10.0) * 1.1) * (1.0 - smoothstep(0.9, 1.0, r));
  }
  float a = shape * vAlpha;
  if (a < 0.002) {
    discard;
  }
  gl_FragColor = vec4(mix(uColor, uHot, vHeat) * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const seededRandom = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const seedsOf = (count: number, seed: number): Float32Array => {
  const random = seededRandom(seed);
  const seeds = new Float32Array(count * 4);
  for (let index = 0; index < seeds.length; index += 1) {
    seeds[index] = random();
  }
  return seeds;
};

const geometryOf = (
  positions: Float32Array,
  seeds: Float32Array,
  tips: Float32Array,
  normals: Float32Array,
): BufferGeometry => {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 4));
  geometry.setAttribute('aTip', new BufferAttribute(tips, 3));
  geometry.setAttribute('aNormal', new BufferAttribute(normals, 3));
  geometry.boundingSphere = new Sphere(new Vector3(), 1e5);
  return geometry;
};

const uniformsFor = (mode: ParticleMode): ParticleUniforms => ({
  uMode: { value: PARTICLE_MODES[mode] },
  uTime: { value: 0 },
  uColor: { value: new Color(1, 1, 1) },
  uHot: { value: new Color(1, 1, 1) },
  uOpacity: { value: 1 },
  uSize: { value: 0.4 },
  uViewHeight: { value: 1000 },
  uPinMatrix: { value: new Matrix4() },
  uSource: { value: new Vector3() },
  uSourceSize: { value: new Vector3(1, 1, 1) },
  uTargets: { value: Array.from({ length: MAX_TARGETS }, () => new Vector3()) },
  uTargetAlive: { value: Array.from({ length: MAX_TARGETS }, () => 1) },
  uSlotCount: { value: 1 },
  uCrowdSlots: { value: MAX_TARGETS },
  uCrowd: { value: 0 },
  uSpeed: { value: 0.1 },
  uMurk: { value: 0 },
  uSettle: { value: 0 },
  uCentre: { value: new Vector3() },
  uSpread: { value: new Vector3(1, 1, 1) },
  uLight: { value: new Vector3(0, 1, 0) },
  uSweepDir: { value: new Vector3(1, 0, 0) },
  uSweepPos: { value: -100 },
  uSweepWidth: { value: 4 },
});

const systemOf = (mode: ParticleMode, geometry: BufferGeometry): ParticleSystem => {
  const uniforms = uniformsFor(mode);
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
  points.renderOrder = 5;
  return {
    points,
    uniforms,
    setTargets: (offsets, alive, count) => {
      const targets = uniforms.uTargets.value;
      const lives = uniforms.uTargetAlive.value;
      const used = Math.max(1, Math.min(MAX_TARGETS, count, offsets.length));
      for (let index = 0; index < used; index += 1) {
        const offset = offsets[index];
        if (offset !== undefined) {
          targets[index]?.copy(offset);
        }
        lives[index] = alive[index] ?? 1;
      }
      uniforms.uSlotCount.value = used;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
};

export const createStreamParticles = (
  samples: SurfaceSamples,
  tips: readonly Vector3[],
  seed: number,
): ParticleSystem => {
  const tipData = new Float32Array(samples.count * 3);
  const random = seededRandom(seed + 1);
  for (let index = 0; index < samples.count; index += 1) {
    const tip = tips[Math.floor(random() * tips.length)];
    tip?.toArray(tipData, index * 3);
  }
  return systemOf(
    'stream',
    geometryOf(samples.positions, seedsOf(samples.count, seed), tipData, samples.normals),
  );
};

export const createFreeParticles = (
  mode: 'bubbles' | 'dust',
  count: number,
  seed: number,
): ParticleSystem => {
  const empty = new Float32Array(count * 3);
  return systemOf(mode, geometryOf(empty, seedsOf(count, seed), empty, empty));
};

export const createGlintParticles = (samples: SurfaceSamples, seed: number): ParticleSystem =>
  systemOf(
    'glints',
    geometryOf(samples.positions, seedsOf(samples.count, seed), samples.positions, samples.normals),
  );
