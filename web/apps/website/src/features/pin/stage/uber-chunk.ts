import type {
  IUniform,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Texture,
  WebGLProgramParametersWithUniforms,
} from 'three';
import { Color, DataTexture, Matrix4, RGFormat, Vector2, Vector3 } from 'three';
import type { SurfaceLook } from './surfaces';

export interface UberSharedUniforms {
  uPinInverse: IUniform<Matrix4>;
  uEnvTint: IUniform<Vector3>;
  uTime: IUniform<number>;
}

export interface UberUniforms {
  uFromColor: IUniform<Color>;
  uFromMetal: IUniform<number>;
  uFromRough: IUniform<number>;
  uToColor: IUniform<Color>;
  uToMetal: IUniform<number>;
  uToRough: IUniform<number>;
  uFromGrit: IUniform<number>;
  uToGrit: IUniform<number>;
  uFromMottle: IUniform<number>;
  uToMottle: IUniform<number>;
  uFromSparkle: IUniform<number>;
  uToSparkle: IUniform<number>;
  uMix: IUniform<number>;
  uRevealOn: IUniform<number>;
  uRevealProgress: IUniform<number>;
  uRevealSoft: IUniform<number>;
  uRevealAxis: IUniform<Vector3>;
  uRevealAxisScale: IUniform<number>;
  uRevealAxisOffset: IUniform<number>;
  uRevealEdgeBias: IUniform<number>;
  uRevealNoiseAmp: IUniform<number>;
  uRevealNoiseFreq: IUniform<number>;
  uBandColor: IUniform<Color>;
  uBandWidth: IUniform<number>;
  uSweepDir: IUniform<Vector3>;
  uSweepPos: IUniform<number>;
  uSweepWidth: IUniform<number>;
  uSweepAmount: IUniform<number>;
  uSweepColor: IUniform<Color>;
  uRimAmount: IUniform<number>;
  uRimColor: IUniform<Color>;
  uPulse: IUniform<number>;
  uPulseColor: IUniform<Color>;
  uBackDark: IUniform<number>;
  uShellInset: IUniform<number>;
  uInstanceLocal: IUniform<number>;
  uInstancePin: IUniform<Matrix4>;
  uEnvScale: IUniform<number>;
  uClearcoatEnv: IUniform<number>;
  uRevealCut: IUniform<number>;
  uCrease: IUniform<number>;
  uLayerAmp: IUniform<number>;
  uLayerH: IUniform<number>;
  uLayerAxis: IUniform<Vector3>;
  uLayerFrom: IUniform<number>;
  uLayerNoise: IUniform<number>;
  uBrushed: IUniform<number>;
  uCutOn: IUniform<number>;
  uCutAxis: IUniform<Vector3>;
  uCutPos: IUniform<number>;
  uCutKeep: IUniform<number>;
  uCutGlow: IUniform<Color>;
  uCutGlowWidth: IUniform<number>;
  uSliceOn: IUniform<number>;
  uSliceNormal: IUniform<Vector3>;
  uSliceConstant: IUniform<number>;
  uSliceColor: IUniform<Color>;
  uSliceWidth: IUniform<number>;
  uCapOn: IUniform<number>;
  uCapColor: IUniform<Color>;
  uTear: IUniform<number>;
  uTearFrom: IUniform<number>;
  uTearTo: IUniform<number>;
  uTearY: IUniform<number>;
  uTearWidth: IUniform<number>;
  uTearColor: IUniform<Color>;
  uMask: IUniform<Texture>;
  uMaskOn: IUniform<number>;
  uMaskBevel: IUniform<number>;
  uDissolve: IUniform<number>;
  uWordMap: IUniform<Texture>;
  uWordAmount: IUniform<number>;
  uWordCentre: IUniform<Vector2>;
  uWordSize: IUniform<Vector2>;
  uWordPlane: IUniform<number>;
  uWordColor: IUniform<Color>;
  uFlowOn: IUniform<number>;
  uFlowCentre: IUniform<Vector3>;
  uFlowRadius: IUniform<number>;
  uFlowWet: IUniform<number>;
  uFlowColor: IUniform<Color>;
}

export const OPEN_MASK = new DataTexture(new Uint8Array([255, 255]), 1, 1, RGFormat);
OPEN_MASK.needsUpdate = true;

export const createSharedUniforms = (): UberSharedUniforms => ({
  uPinInverse: { value: new Matrix4() },
  uEnvTint: { value: new Vector3(1, 1, 1) },
  uTime: { value: 0 },
});

export const createUberUniforms = (): UberUniforms => ({
  uFromColor: { value: new Color(1, 1, 1) },
  uFromMetal: { value: 0 },
  uFromRough: { value: 0.5 },
  uToColor: { value: new Color(1, 1, 1) },
  uToMetal: { value: 0 },
  uToRough: { value: 0.5 },
  uFromGrit: { value: 0 },
  uToGrit: { value: 0 },
  uFromMottle: { value: 0 },
  uToMottle: { value: 0 },
  uFromSparkle: { value: 0 },
  uToSparkle: { value: 0 },
  uMix: { value: 0 },
  uRevealOn: { value: 0 },
  uRevealProgress: { value: 0 },
  uRevealSoft: { value: 0.05 },
  uRevealAxis: { value: new Vector3(1, 0, 0) },
  uRevealAxisScale: { value: 1 / 43 },
  uRevealAxisOffset: { value: 0.5 },
  uRevealEdgeBias: { value: 0 },
  uRevealNoiseAmp: { value: 0 },
  uRevealNoiseFreq: { value: 0.6 },
  uBandColor: { value: new Color(0, 0, 0) },
  uBandWidth: { value: 0.03 },
  uSweepDir: { value: new Vector3(1, 0, 0) },
  uSweepPos: { value: -100 },
  uSweepWidth: { value: 4 },
  uSweepAmount: { value: 0 },
  uSweepColor: { value: new Color(1, 0.9, 0.7) },
  uRimAmount: { value: 0 },
  uRimColor: { value: new Color(1, 1, 1) },
  uPulse: { value: 0 },
  uPulseColor: { value: new Color(1, 0.85, 0.55) },
  uBackDark: { value: 0 },
  uShellInset: { value: 0 },
  uInstanceLocal: { value: 0 },
  uInstancePin: { value: new Matrix4() },
  uEnvScale: { value: 1 },
  uClearcoatEnv: { value: 1 },
  uRevealCut: { value: 0 },
  uCrease: { value: 0 },
  uLayerAmp: { value: 0 },
  uLayerH: { value: 0.45 },
  uLayerAxis: { value: new Vector3(0, 1, 0) },
  uLayerFrom: { value: -1e4 },
  uLayerNoise: { value: 0 },
  uBrushed: { value: 0 },
  uCutOn: { value: 0 },
  uCutAxis: { value: new Vector3(1, 0, 0) },
  uCutPos: { value: 0 },
  uCutKeep: { value: 1 },
  uCutGlow: { value: new Color(0, 0, 0) },
  uCutGlowWidth: { value: 0.6 },
  uSliceOn: { value: 0 },
  uSliceNormal: { value: new Vector3(0, 1, 0) },
  uSliceConstant: { value: 0 },
  uSliceColor: { value: new Color(0, 0, 0) },
  uSliceWidth: { value: 0.25 },
  uCapOn: { value: 0 },
  uCapColor: { value: new Color(0, 0, 0) },
  uTear: { value: 0 },
  uTearFrom: { value: -21 },
  uTearTo: { value: -4 },
  uTearY: { value: 0 },
  uTearWidth: { value: 0.38 },
  uTearColor: { value: new Color(0, 0, 0) },
  uMask: { value: OPEN_MASK },
  uMaskOn: { value: 0 },
  uMaskBevel: { value: 0 },
  uDissolve: { value: 1 },
  uWordMap: { value: OPEN_MASK },
  uWordAmount: { value: 0 },
  uWordCentre: { value: new Vector2() },
  uWordSize: { value: new Vector2(1, 1) },
  uWordPlane: { value: 0 },
  uWordColor: { value: new Color(1, 1, 1) },
  uFlowOn: { value: 0 },
  uFlowCentre: { value: new Vector3() },
  uFlowRadius: { value: 0 },
  uFlowWet: { value: 0 },
  uFlowColor: { value: new Color(0, 0, 0) },
});

const EFFECT_DEFAULTS = createUberUniforms();

type EffectKey = Exclude<
  keyof UberUniforms,
  | 'uFromColor'
  | 'uFromMetal'
  | 'uFromRough'
  | 'uToColor'
  | 'uToMetal'
  | 'uToRough'
  | 'uFromGrit'
  | 'uToGrit'
  | 'uFromMottle'
  | 'uToMottle'
  | 'uFromSparkle'
  | 'uToSparkle'
  | 'uInstanceLocal'
  | 'uInstancePin'
  | 'uMix'
  | 'uEnvScale'
  | 'uClearcoatEnv'
  | 'uMask'
  | 'uMaskOn'
  | 'uMaskBevel'
  | 'uDissolve'
  | 'uWordMap'
  | 'uWordCentre'
  | 'uWordSize'
  | 'uWordPlane'
>;

type NumberEffectKey = {
  [K in EffectKey]: UberUniforms[K] extends IUniform<number> ? K : never;
}[EffectKey];

type ColorEffectKey = {
  [K in EffectKey]: UberUniforms[K] extends IUniform<Color> ? K : never;
}[EffectKey];

type VectorEffectKey = {
  [K in EffectKey]: UberUniforms[K] extends IUniform<Vector3> ? K : never;
}[EffectKey];

const NUMBER_EFFECTS: readonly NumberEffectKey[] = [
  'uRevealOn',
  'uRevealProgress',
  'uRevealSoft',
  'uRevealAxisScale',
  'uRevealAxisOffset',
  'uRevealEdgeBias',
  'uRevealNoiseAmp',
  'uRevealNoiseFreq',
  'uBandWidth',
  'uSweepPos',
  'uSweepWidth',
  'uSweepAmount',
  'uRimAmount',
  'uPulse',
  'uBackDark',
  'uShellInset',
  'uRevealCut',
  'uCrease',
  'uLayerAmp',
  'uLayerH',
  'uLayerFrom',
  'uLayerNoise',
  'uBrushed',
  'uCutOn',
  'uCutPos',
  'uCutKeep',
  'uCutGlowWidth',
  'uSliceOn',
  'uSliceConstant',
  'uSliceWidth',
  'uCapOn',
  'uTear',
  'uTearFrom',
  'uTearTo',
  'uTearY',
  'uTearWidth',
  'uWordAmount',
  'uFlowOn',
  'uFlowRadius',
  'uFlowWet',
];

const COLOR_EFFECTS: readonly ColorEffectKey[] = [
  'uBandColor',
  'uSweepColor',
  'uRimColor',
  'uPulseColor',
  'uCutGlow',
  'uSliceColor',
  'uCapColor',
  'uTearColor',
  'uWordColor',
  'uFlowColor',
];

const VECTOR_EFFECTS: readonly VectorEffectKey[] = [
  'uRevealAxis',
  'uSweepDir',
  'uLayerAxis',
  'uCutAxis',
  'uSliceNormal',
  'uFlowCentre',
];

export const resetEffects = (uniforms: UberUniforms): void => {
  for (const key of NUMBER_EFFECTS) {
    uniforms[key].value = EFFECT_DEFAULTS[key].value;
  }
  for (const key of COLOR_EFFECTS) {
    uniforms[key].value.copy(EFFECT_DEFAULTS[key].value);
  }
  for (const key of VECTOR_EFFECTS) {
    uniforms[key].value.copy(EFFECT_DEFAULTS[key].value);
  }
};

export const setLook = (
  uniforms: UberUniforms,
  from: SurfaceLook,
  to: SurfaceLook,
  mix: number,
): void => {
  uniforms.uFromColor.value.setRGB(from.color[0], from.color[1], from.color[2]);
  uniforms.uFromMetal.value = from.metalness;
  uniforms.uFromRough.value = from.roughness;
  uniforms.uToColor.value.setRGB(to.color[0], to.color[1], to.color[2]);
  uniforms.uToMetal.value = to.metalness;
  uniforms.uToRough.value = to.roughness;
  uniforms.uFromGrit.value = from.grit ?? 0;
  uniforms.uToGrit.value = to.grit ?? 0;
  uniforms.uFromMottle.value = from.mottle ?? 0;
  uniforms.uToMottle.value = to.mottle ?? 0;
  uniforms.uFromSparkle.value = from.sparkle ?? 0;
  uniforms.uToSparkle.value = to.sparkle ?? 0;
  uniforms.uMix.value = mix;
  uniforms.uEnvScale.value = from.envIntensity + (to.envIntensity - from.envIntensity) * mix;
};

const VERTEX_HEAD = `
uniform mat4 uPinInverse;
uniform float uShellInset;
uniform float uInstanceLocal;
uniform mat4 uInstancePin;
varying vec3 vPinPos;
varying vec3 vUberWorld;
varying vec2 vUberUv;
`;

const VERTEX_WORLD = `
vUberUv = uv;
vec4 uberWorld = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
uberWorld = instanceMatrix * uberWorld;
#endif
uberWorld = modelMatrix * uberWorld;
vUberWorld = uberWorld.xyz;
vPinPos = (uPinInverse * uberWorld).xyz;
#ifdef USE_INSTANCING
if (uInstanceLocal > 0.5) {
  vPinPos = (uInstancePin * vec4(transformed, 1.0)).xyz;
}
#endif
`;

const FRAGMENT_HEAD = `
uniform vec3 uEnvTint;
uniform float uTime;
uniform vec3 uFromColor;
uniform float uFromMetal;
uniform float uFromRough;
uniform vec3 uToColor;
uniform float uToMetal;
uniform float uToRough;
uniform float uFromGrit;
uniform float uToGrit;
uniform float uFromMottle;
uniform float uToMottle;
uniform float uFromSparkle;
uniform float uToSparkle;
uniform float uMix;
uniform float uRevealOn;
uniform float uRevealProgress;
uniform float uRevealSoft;
uniform vec3 uRevealAxis;
uniform float uRevealAxisScale;
uniform float uRevealAxisOffset;
uniform float uRevealEdgeBias;
uniform float uRevealNoiseAmp;
uniform float uRevealNoiseFreq;
uniform vec3 uBandColor;
uniform float uBandWidth;
uniform vec3 uSweepDir;
uniform float uSweepPos;
uniform float uSweepWidth;
uniform float uSweepAmount;
uniform vec3 uSweepColor;
uniform float uRimAmount;
uniform vec3 uRimColor;
uniform float uPulse;
uniform vec3 uPulseColor;
uniform float uBackDark;
uniform float uEnvScale;
uniform float uClearcoatEnv;
uniform float uRevealCut;
uniform float uCrease;
uniform float uLayerAmp;
uniform float uLayerH;
uniform vec3 uLayerAxis;
uniform float uLayerFrom;
uniform float uLayerNoise;
uniform float uBrushed;
uniform float uCutOn;
uniform vec3 uCutAxis;
uniform float uCutPos;
uniform float uCutKeep;
uniform vec3 uCutGlow;
uniform float uCutGlowWidth;
uniform float uSliceOn;
uniform vec3 uSliceNormal;
uniform float uSliceConstant;
uniform vec3 uSliceColor;
uniform float uSliceWidth;
uniform float uCapOn;
uniform vec3 uCapColor;
uniform float uTear;
uniform float uTearFrom;
uniform float uTearTo;
uniform float uTearY;
uniform float uTearWidth;
uniform vec3 uTearColor;
uniform sampler2D uMask;
uniform float uMaskOn;
uniform float uMaskBevel;
uniform float uDissolve;
uniform sampler2D uWordMap;
uniform float uWordAmount;
uniform vec2 uWordCentre;
uniform vec2 uWordSize;
uniform float uWordPlane;
uniform vec3 uWordColor;
uniform float uFlowOn;
uniform vec3 uFlowCentre;
uniform float uFlowRadius;
uniform float uFlowWet;
uniform vec3 uFlowColor;
varying vec3 vPinPos;
varying vec3 vUberWorld;
varying vec2 vUberUv;

float uberHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float uberNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(uberHash(i), uberHash(i + vec3(1, 0, 0)), f.x),
        mix(uberHash(i + vec3(0, 1, 0)), uberHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(uberHash(i + vec3(0, 0, 1)), uberHash(i + vec3(1, 0, 1)), f.x),
        mix(uberHash(i + vec3(0, 1, 1)), uberHash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

float uberFbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * uberNoise(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

float uberMix;
float uberGrit;
float uberMottle;
float uberFlake;
float uberBand;
float uberTearEdge;
float uberCap;
float uberFlowEdge;

float uberLayerCoord() {
  return dot(vPinPos, uLayerAxis) + (uberNoise(vPinPos * 0.9) - 0.5) * uLayerNoise;
}

float uberLayerFade() {
  float coord = dot(vPinPos, uLayerAxis);
  float pixels = uLayerH / max(length(vec2(dFdx(coord), dFdy(coord))), 1e-5);
  return smoothstep(1.6, 4.5, pixels) * step(uLayerFrom, coord);
}

float uberLayerWave() {
  if (uLayerAmp <= 0.0) {
    return 0.0;
  }
  return sin(6.2831853 * uberLayerCoord() / uLayerH) * uberLayerFade();
}

vec2 uberHeightGradient() {
  vec2 gradient = vec2(0.0);
  if (uLayerAmp > 0.0) {
    float coord = dot(vPinPos, uLayerAxis);
    float phase = 6.2831853 * uberLayerCoord() / uLayerH;
    float slope = uLayerAmp * 0.35 * 6.2831853 * cos(phase) * uberLayerFade();
    gradient += slope * vec2(dFdx(coord), dFdy(coord));
  }
  if (uMaskOn > 0.5) {
    vec2 texel = 1.5 / vec2(textureSize(uMask, 0));
    float slopeU = texture2D(uMask, vUberUv + vec2(texel.x, 0.0)).g
      - texture2D(uMask, vUberUv - vec2(texel.x, 0.0)).g;
    float slopeV = texture2D(uMask, vUberUv + vec2(0.0, texel.y)).g
      - texture2D(uMask, vUberUv - vec2(0.0, texel.y)).g;
    vec2 slope = uMaskBevel * vec2(slopeU / (2.0 * texel.x), slopeV / (2.0 * texel.y));
    gradient += vec2(dot(slope, dFdx(vUberUv)), dot(slope, dFdy(vUberUv)));
  }
  if (max(uFromGrit, uToGrit) > 0.0) {
    float grain = 0.035 * uberNoise(vPinPos * 6.0) + 0.012 * uberNoise(vPinPos * 15.0)
      + 0.05 * uberNoise(vPinPos * 2.2);
    gradient += uberGrit * vec2(dFdx(grain), dFdy(grain));
  }
  if (uBrushed > 0.0) {
    float brushed = uBrushed * 0.004 * uberNoise(vec3(vPinPos.x * 0.3, vPinPos.y * 40.0, vPinPos.z * 0.3));
    gradient += vec2(dFdx(brushed), dFdy(brushed));
  }
  return gradient;
}

vec3 uberBump(vec3 surfacePosition, vec3 surfaceNormal, vec2 heightGradient) {
  vec3 dpdx = dFdx(surfacePosition);
  vec3 dpdy = dFdy(surfacePosition);
  vec3 r1 = cross(dpdy, surfaceNormal);
  vec3 r2 = cross(surfaceNormal, dpdx);
  float det = dot(dpdx, r1);
  vec3 gradient = sign(det) * (heightGradient.x * r1 + heightGradient.y * r2);
  return normalize(abs(det) * surfaceNormal - gradient);
}

void uberResolve() {
  if (uRevealOn < 0.5) {
    uberMix = uMix;
    uberBand = 0.0;
    return;
  }
  float axial = dot(vPinPos, uRevealAxis) * uRevealAxisScale + uRevealAxisOffset;
  float radial = length(vPinPos.xy) / 22.0;
  float field = mix(axial, radial, uRevealEdgeBias)
    + (uberFbm(vPinPos * uRevealNoiseFreq) - 0.5) * uRevealNoiseAmp;
  if (uRevealCut > 0.5 && field > uRevealProgress) {
    discard;
  }
  uberMix = 1.0 - smoothstep(uRevealProgress - uRevealSoft, uRevealProgress, field);
  uberBand = (1.0 - smoothstep(0.0, uBandWidth, abs(field - uRevealProgress)))
    * step(0.001, uRevealProgress) * step(uRevealProgress, 0.999);
}
`;

const COLOR_TERMS = `
if (uMaskOn > 0.5 && texture2D(uMask, vUberUv).r < 0.5) {
  discard;
}
if (uDissolve < 0.999 && uberFbm(vec3(vUberUv * 84.0, 2.3)) > uDissolve * 1.2 - 0.1) {
  discard;
}
if (uCutOn > 0.5 && (dot(vPinPos, uCutAxis) - uCutPos) * uCutKeep < 0.0) {
  discard;
}
uberTearEdge = 0.0;
if (uTear > 0.0) {
  float tearFront = mix(uTearFrom, uTearTo, uTear);
  float along = (vPinPos.x - uTearFrom) / (uTearTo - uTearFrom);
  float behind = (tearFront - vPinPos.x) / (uTearTo - uTearFrom);
  if (behind > 0.0 && along > 0.0) {
    float crackY = uTearY + (uberFbm(vec3(vPinPos.x * 0.32, 3.1, 0.0)) - 0.5) * 0.55
      + (uberNoise(vec3(vPinPos.x * 4.0, 7.7, 0.0)) - 0.5) * 0.07;
    float width = uTearWidth * clamp(behind * 4.0, 0.0, 1.0) * (0.45 + 0.55 * uTear);
    float gap = abs(vPinPos.y - crackY) - width;
    if (gap < 0.0) {
      discard;
    }
    uberTearEdge = 1.0 - smoothstep(0.0, 0.1 + 0.25 * uTearWidth, gap);
  }
}
uberFlowEdge = 0.0;
if (uFlowOn > 0.5) {
  vec2 flowOffset = vPinPos.xy - uFlowCentre.xy;
  float flowAngle = atan(flowOffset.y, flowOffset.x);
  float flowWobble = uberFbm(vec3(cos(flowAngle) * 1.7, sin(flowAngle) * 1.7, uFlowCentre.x * 0.37 + uFlowCentre.y * 0.61)) - 0.5;
  float flowReach = uFlowRadius * (1.0 + 0.3 * flowWobble);
  float flowGap = flowReach - length(flowOffset);
  if (flowGap < 0.0) {
    discard;
  }
  uberFlowEdge = 1.0 - smoothstep(0.0, 0.45, flowGap);
}
uberCap = (uCapOn > 0.5 && !gl_FrontFacing) ? 1.0 : 0.0;
uberResolve();
diffuseColor.rgb = mix(uFromColor, uToColor, uberMix);
uberGrit = mix(uFromGrit, uToGrit, uberMix);
uberMottle = mix(uFromMottle, uToMottle, uberMix);
uberFlake = 0.0;
if (max(uFromSparkle, uToSparkle) > 0.0) {
  vec3 flakeCell = floor(vPinPos * 6.0);
  float footprint = length(fwidth(vPinPos));
  uberFlake = mix(uFromSparkle, uToSparkle, uberMix) * step(0.985, uberHash(flakeCell))
    * (1.0 - smoothstep(0.08, 0.25, footprint));
}
if (uberGrit > 0.0) {
  float soot = uberFbm(vPinPos * 0.7);
  float pits = uberNoise(vPinPos * 9.0);
  float nodules = uberNoise(vPinPos * 2.2);
  float reach = smoothstep(0.35, 1.0, length(vPinPos.xy) / 22.0);
  diffuseColor.rgb *= mix(1.0, (0.4 + 0.85 * soot) * (0.7 + 0.45 * pits) * (0.6 + 0.6 * nodules) * (1.0 - 0.5 * reach), uberGrit);
}
if (uberMottle > 0.0) {
  diffuseColor.rgb *= 1.0 + (uberFbm(vPinPos * 1.6) - 0.5) * 1.4 * uberMottle;
}
if (!gl_FrontFacing) {
  diffuseColor.rgb *= 1.0 - uBackDark;
}
diffuseColor.rgb *= 1.0 - uberCap;
`;

const ROUGHNESS_TERMS = `
roughnessFactor = mix(uFromRough, uToRough, uberMix);
if (uberMottle > 0.0) {
  roughnessFactor = clamp(roughnessFactor + (uberFbm(vPinPos * 2.3 + 7.1) - 0.5) * 2.0 * uberMottle, 0.04, 1.0);
}
roughnessFactor = mix(roughnessFactor, 1.0, 0.3 * uberGrit);
if (uLayerAmp > 0.0) {
  roughnessFactor = mix(roughnessFactor, 0.6, clamp(uLayerAmp, 0.0, 1.0) * (0.5 + 0.5 * uberLayerWave()));
}
if (uBrushed > 0.0) {
  roughnessFactor = clamp(roughnessFactor + (uberNoise(vec3(vPinPos.x * 0.3, vPinPos.y * 40.0, vPinPos.z * 0.3)) - 0.5) * 0.25 * uBrushed, 0.04, 1.0);
}
roughnessFactor = mix(roughnessFactor, 0.05, uFlowWet * uberFlowEdge);
roughnessFactor = mix(roughnessFactor, 1.0, uberCap);
`;

const METALNESS_TERMS = `
metalnessFactor = mix(uFromMetal, uToMetal, uberMix) * (1.0 - uberCap);
`;

const NORMAL_TERMS = `
if (uLayerAmp > 0.0 || uBrushed > 0.0 || uMaskOn > 0.5 || max(uFromGrit, uToGrit) > 0.0) {
  normal = uberBump(-vViewPosition, normal, uberHeightGradient());
}
if (uCrease > 0.0) {
  float crease = smoothstep(0.15, 0.6, length(fwidth(normal)));
  diffuseColor.rgb *= 1.0 - 0.35 * uCrease * crease;
}
`;

const EMISSIVE_TERMS = `
{
  vec3 uberView = normalize(vViewPosition);
  float uberFacing = 1.0 - clamp(dot(normal, uberView), 0.0, 1.0);
  float uberFresnel = uberFacing * uberFacing * uberFacing;
  float uberSweep = exp(-pow((dot(vPinPos, uSweepDir) - uSweepPos) / uSweepWidth, 2.0));
  totalEmissiveRadiance += uBandColor * uberBand;
  totalEmissiveRadiance += uSweepColor * uSweepAmount * uberSweep * (0.25 + uberFresnel);
  totalEmissiveRadiance += uRimColor * uRimAmount * uberFresnel;
  totalEmissiveRadiance += uPulseColor * uPulse;
  totalEmissiveRadiance += uTearColor * uberTearEdge;
  totalEmissiveRadiance += uFlowColor * uberFlowEdge * uFlowWet * (0.4 + uberFresnel);
  if (uberFlake > 0.0) {
    vec3 flakeTilt = vec3(uberHash(floor(vPinPos * 6.0) + 3.1), uberHash(floor(vPinPos * 6.0) + 7.7), 1.4) - vec3(0.5, 0.5, 0.0);
    float flakeSpark = pow(clamp(dot(normalize(normal + 0.6 * flakeTilt), uberView), 0.0, 1.0), 24.0);
    totalEmissiveRadiance += vec3(1.0, 0.62, 0.42) * uberFlake * flakeSpark * 0.9;
  }
  if (uWordAmount > 0.0) {
    vec3 wordRay = reflect(-uberView, normal);
    vec3 wordAt = -vViewPosition;
    float wordReach = (uWordPlane - wordAt.z) / max(wordRay.z, 0.05);
    vec2 wordUv = (wordAt.xy + wordRay.xy * wordReach - uWordCentre) / uWordSize + 0.5;
    float wordInside = step(0.0, wordUv.x) * step(wordUv.x, 1.0) * step(0.0, wordUv.y) * step(wordUv.y, 1.0)
      * smoothstep(0.05, 0.2, wordRay.z);
    float wordInk = texture2D(uWordMap, clamp(wordUv, 0.0, 1.0)).r * wordInside;
    vec3 wordF0 = mix(vec3(0.04), diffuseColor.rgb, metalnessFactor);
    vec3 wordFresnel = wordF0 + (1.0 - wordF0) * pow(1.0 - clamp(dot(normal, uberView), 0.0, 1.0), 5.0);
    float wordGloss = (1.0 - roughnessFactor) * (1.0 - roughnessFactor);
    totalEmissiveRadiance += min(uWordColor * wordInk * wordFresnel * wordGloss * uWordAmount, wordF0 * 1.15);
  }
  if (uCutOn > 0.5) {
    float cutDistance = abs(dot(vPinPos, uCutAxis) - uCutPos);
    totalEmissiveRadiance += uCutGlow * (1.0 - smoothstep(0.0, uCutGlowWidth, cutDistance));
  }
  if (uSliceOn > 0.5) {
    float sliceDistance = abs(dot(vUberWorld, uSliceNormal) + uSliceConstant);
    totalEmissiveRadiance += uSliceColor * (1.0 - smoothstep(0.0, uSliceWidth, sliceDistance));
  }
  totalEmissiveRadiance = mix(totalEmissiveRadiance, uCapColor, uberCap);
}
`;

const ENV_TERMS = `
iblIrradiance *= uEnvTint;
#if defined( RE_IndirectSpecular )
radiance *= uEnvTint * uEnvScale;
clearcoatRadiance *= uEnvTint * uClearcoatEnv;
#endif
`;

const inject = (source: string, anchor: string, addition: string): string => {
  if (!source.includes(anchor)) {
    throw new Error(`Uber chunk anchor missing: ${anchor}`);
  }
  return source.replace(anchor, `${anchor}\n${addition}`);
};

const applyUberChunk = (
  shader: WebGLProgramParametersWithUniforms,
  uniforms: UberUniforms,
  shared: UberSharedUniforms,
): void => {
  Object.assign(shader.uniforms, uniforms, shared);
  let vertex = inject(shader.vertexShader, '#include <common>', VERTEX_HEAD);
  vertex = inject(vertex, '#include <begin_vertex>', 'transformed -= objectNormal * uShellInset;');
  vertex = inject(vertex, '#include <project_vertex>', VERTEX_WORLD);
  let fragment = inject(shader.fragmentShader, '#include <common>', FRAGMENT_HEAD);
  fragment = inject(fragment, '#include <color_fragment>', COLOR_TERMS);
  fragment = inject(fragment, '#include <roughnessmap_fragment>', ROUGHNESS_TERMS);
  fragment = inject(fragment, '#include <metalnessmap_fragment>', METALNESS_TERMS);
  fragment = inject(fragment, '#include <normal_fragment_maps>', NORMAL_TERMS);
  fragment = inject(fragment, '#include <emissivemap_fragment>', EMISSIVE_TERMS);
  fragment = inject(fragment, '#include <lights_fragment_maps>', ENV_TERMS);
  shader.vertexShader = vertex;
  shader.fragmentShader = fragment;
};

export const installUberChunk = (
  material: MeshStandardMaterial | MeshPhysicalMaterial,
  cacheKey: string,
  uniforms: UberUniforms,
  shared: UberSharedUniforms,
): void => {
  material.onBeforeCompile = (shader) => applyUberChunk(shader, uniforms, shared);
  material.customProgramCacheKey = () => cacheKey;
};
