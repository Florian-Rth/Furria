import type { IUniform, Texture } from 'three';
import {
  Color,
  CustomBlending,
  DoubleSide,
  Matrix4,
  NormalBlending,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  Vector3,
  Vector4,
} from 'three';
import { OPEN_MASK } from './uber-chunk';

export const SWARM_MODES = { galaxy: 0, confetti: 1 } as const;

export const SWARM_KINDS = { pin: 0, centre: 1, dot: 2, core: 3 } as const;

export type SwarmMode = keyof typeof SWARM_MODES;

export interface SwarmUniforms {
  [name: string]: IUniform<Color | Matrix4 | Texture | Vector3 | Vector4 | number>;
  uMode: IUniform<number>;
  uTime: IUniform<number>;
  uTurn: IUniform<number>;
  uOpacity: IUniform<number>;
  uCentreOpacity: IUniform<number>;
  uMap: IUniform<Texture>;
  uTiles: IUniform<number>;
  uSpace: IUniform<Matrix4>;
  uCentreSpace: IUniform<Matrix4>;
  uGlow: IUniform<Color>;
  uLight: IUniform<Vector3>;
  uFall: IUniform<number>;
  uSpriteCap: IUniform<number>;
  uNear: IUniform<number>;
  uCopyMask: IUniform<Vector4>;
  uClear: IUniform<Vector4>;
}

export interface SwarmMaterial {
  material: ShaderMaterial;
  uniforms: SwarmUniforms;
}

const VERTEX = `
uniform float uMode;
uniform float uTime;
uniform float uTurn;
uniform float uTiles;
uniform float uFall;
uniform float uSpriteCap;
uniform float uNear;
uniform vec4 uCopyMask;
uniform vec4 uClear;
uniform mat4 uSpace;
uniform mat4 uCentreSpace;
attribute vec4 aOrbit;
attribute vec4 aLook;
varying vec2 vSwarmUv;
varying float vSwarmTile;
varying float vSwarmKind;
varying float vSwarmTwinkle;
varying vec3 vSwarmNormal;
varying vec3 vSwarmView;
varying float vSwarmWhite;
varying float vSwarmFade;

vec3 swarmRotate(vec3 v, vec3 axis, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

float swarmCopyFade(vec2 ndc) {
  if (uCopyMask.z < 0.5) {
    return 1.0;
  }
  float along = uCopyMask.x < 0.5 ? ndc.x * 0.5 + 0.5 : 1.0 - (0.5 - ndc.y * 0.5);
  return smoothstep(uCopyMask.y, uCopyMask.y + uCopyMask.w, along);
}

void main() {
  vSwarmUv = uv;
  vSwarmTile = aOrbit.w;
  vSwarmKind = aLook.w;
  vSwarmNormal = vec3(0.0, 0.0, 1.0);
  vSwarmView = vec3(0.0, 0.0, 1.0);
  vSwarmWhite = 0.0;
  vSwarmTwinkle = 1.0;
  vSwarmFade = 1.0;
  if (uMode < 0.5) {
    float kind = aLook.w;
    bool centrePin = kind > 0.5 && kind < 1.5;
    float radius = aOrbit.x;
    float speed = 0.16 * pow(max(radius, 30.0) / 60.0, -1.5);
    float angle = aOrbit.y + speed * uTime + uTurn * (0.35 + 0.65 * speed / 0.16);
    vec3 centre = vec3(cos(angle) * radius, aOrbit.z, sin(angle) * radius);
    mat4 space = centrePin ? uCentreSpace : uSpace;
    vec4 viewCentre = viewMatrix * space * vec4(centre, 1.0);
    if (centrePin) {
      viewCentre.z += 6.0;
    }
    float depth = max(-viewCentre.z, 1.0);
    float size = aLook.x;
    float fade = 1.0;
    if (!centrePin) {
      float projected = size * projectionMatrix[1][1] / depth;
      float cap = kind < 0.5 ? uSpriteCap : (kind < 2.5 ? uSpriteCap * 0.22 : 0.9);
      size *= min(1.0, cap / max(projected, 1e-4));
    }
    if (!centrePin) {
      fade *= smoothstep(uNear, uNear * 2.0, depth);
      vec4 clipCentre = projectionMatrix * viewCentre;
      vec2 ndc = clipCentre.xy / max(clipCentre.w, 1e-3);
      fade *= swarmCopyFade(ndc);
      if (uClear.z > 0.0) {
        vec2 offset = (ndc - uClear.xy) * vec2(uClear.w, 1.0);
        float keep = smoothstep(uClear.z * 0.55, uClear.z, length(offset));
        fade *= keep;
        size *= 0.3 + 0.7 * keep;
      }
    }
    float roll = kind < 0.5 ? aLook.y : 0.0;
    vec2 corner = position.xy * size;
    corner = vec2(corner.x * cos(roll) - corner.y * sin(roll), corner.x * sin(roll) + corner.y * cos(roll));
    vSwarmTwinkle = 0.78 + 0.22 * sin(uTime * (0.7 + aLook.z * 1.6) + aLook.z * 40.0);
    vSwarmFade = fade;
    gl_Position = projectionMatrix * (viewCentre + vec4(corner, 0.0, 0.0));
  } else {
    float t = uTime;
    float phase = aLook.z * 6.2831853;
    vec3 axis = normalize(vec3(sin(phase * 1.7), cos(phase * 2.3), 0.35 + 0.4 * sin(phase * 3.1)));
    float spinAngle = aLook.y * t + phase * 2.0;
    vec3 local = swarmRotate(position * aLook.x, axis, spinAngle);
    vec3 drift = vec3(
      aOrbit.x + sin(t * (1.1 + aLook.z) + phase) * 6.0,
      aOrbit.y - uFall * (0.75 + 0.5 * aLook.z) * t,
      aOrbit.z + cos(t * (0.9 + aLook.z) + phase) * 5.0
    );
    vec4 world = uSpace * vec4(local + drift, 1.0);
    vec4 viewPosition = viewMatrix * world;
    vSwarmNormal = normalize((viewMatrix * uSpace * vec4(swarmRotate(normal, axis, spinAngle), 0.0)).xyz);
    vSwarmView = normalize(-viewPosition.xyz);
    vSwarmWhite = aOrbit.w;
    vec4 clip = projectionMatrix * viewPosition;
    vSwarmFade = swarmCopyFade(clip.xy / max(clip.w, 1e-3));
    gl_Position = clip;
  }
}
`;

const FRAGMENT = `
uniform float uMode;
uniform float uOpacity;
uniform float uCentreOpacity;
uniform float uTiles;
uniform sampler2D uMap;
uniform vec3 uGlow;
uniform vec3 uLight;
varying vec2 vSwarmUv;
varying float vSwarmTile;
varying float vSwarmKind;
varying float vSwarmTwinkle;
varying vec3 vSwarmNormal;
varying vec3 vSwarmView;
varying float vSwarmWhite;
varying float vSwarmFade;

vec3 swarmLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

void main() {
  if (uMode < 0.5) {
    vec2 p = vSwarmUv * 2.0 - 1.0;
    float r = length(p);
    if (vSwarmKind < 1.5) {
      vec2 tileUv = vec2((vSwarmTile + vSwarmUv.x) / uTiles, vSwarmUv.y);
      vec3 image = swarmLinear(texture2D(uMap, tileUv).rgb);
      float coverage = clamp(max(image.r, max(image.g, image.b)) * 18.0, 0.0, 1.0);
      float centre = step(0.5, vSwarmKind);
      float weight = mix(uOpacity, uCentreOpacity, centre) * vSwarmFade;
      float twinkle = mix(vSwarmTwinkle, 1.0, centre);
      vec3 halo = uGlow * exp(-r * r * 6.0) * 0.05 * (1.0 - centre);
      gl_FragColor = vec4((image * twinkle + halo) * weight, coverage * weight);
    } else if (vSwarmKind < 2.5) {
      float glow = exp(-r * r * 7.0) * (1.0 - smoothstep(0.7, 1.0, r));
      gl_FragColor = vec4(uGlow * 1.5 * glow * vSwarmTwinkle * uOpacity * vSwarmFade, 0.0);
    } else {
      float glow = exp(-r * r * 4.0) * (1.0 - smoothstep(0.75, 1.0, r));
      gl_FragColor = vec4(min(uGlow * glow * 0.3 * uOpacity * vSwarmFade, vec3(0.06)), 0.0);
    }
  } else {
    vec3 n = normalize(vSwarmNormal);
    if (!gl_FrontFacing) {
      n = -n;
    }
    vec3 base = mix(vec3(0.578, 0.0056, 0.0273), vec3(0.888, 0.871, 0.823), vSwarmWhite);
    vec3 l = normalize(uLight);
    vec3 v = normalize(vSwarmView);
    float diffuse = 0.3 + 0.62 * abs(dot(n, l));
    vec3 h = normalize(l + v);
    float spec = pow(max(dot(n, h), 0.0), 90.0) * 1.6;
    vec3 fill = normalize(vec3(0.6, 0.5, 0.6));
    float spec2 = pow(max(dot(n, normalize(fill + v)), 0.0), 40.0) * 0.35;
    float fresnel = 0.04 + 0.96 * pow(1.0 - abs(dot(n, v)), 5.0);
    vec3 colour = base * diffuse + vec3(1.0, 0.9, 0.74) * (spec + spec2 + fresnel * 0.35);
    gl_FragColor = vec4(colour, uOpacity * vSwarmFade);
  }
  #include <colorspace_fragment>
}
`;

export const createSwarmMaterial = (mode: SwarmMode, map: Texture = OPEN_MASK): SwarmMaterial => {
  const uniforms: SwarmUniforms = {
    uMode: { value: SWARM_MODES[mode] },
    uTime: { value: 0 },
    uTurn: { value: 0 },
    uOpacity: { value: 1 },
    uCentreOpacity: { value: 0 },
    uMap: { value: map },
    uTiles: { value: 3 },
    uSpace: { value: new Matrix4() },
    uCentreSpace: { value: new Matrix4() },
    uGlow: { value: new Color(0.5, 0.33, 0.12) },
    uLight: { value: new Vector3(-0.4, 0.8, 0.6) },
    uFall: { value: 50 },
    uSpriteCap: { value: 0.12 },
    uNear: { value: 130 },
    uCopyMask: { value: new Vector4(1, 0, 0, 0.1) },
    uClear: { value: new Vector4(0, 0, 0, 1) },
  };
  const galaxy = mode === 'galaxy';
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: galaxy ? CustomBlending : NormalBlending,
    side: DoubleSide,
    toneMapped: false,
  });
  if (galaxy) {
    material.blendSrc = OneFactor;
    material.blendDst = OneMinusSrcAlphaFactor;
    material.blendSrcAlpha = OneFactor;
    material.blendDstAlpha = OneMinusSrcAlphaFactor;
  }
  return { material, uniforms };
};
