import type { IUniform } from 'three';
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector2, Vector3 } from 'three';
import type { GradePreset } from './grades';

interface BackdropUniforms {
  [name: string]: IUniform<Vector2 | Vector3 | number>;
  uCenter: IUniform<Vector2>;
  uAspect: IUniform<number>;
  uRadius: IUniform<number>;
  uInner: IUniform<Vector3>;
  uOuter: IUniform<Vector3>;
  uFloor: IUniform<Vector3>;
  uFloorY: IUniform<number>;
  uLight: IUniform<number>;
  uShimmer: IUniform<number>;
  uMurk: IUniform<number>;
  uWide: IUniform<number>;
  uTime: IUniform<number>;
}

export interface Backdrop {
  mesh: Mesh;
  setGrade: (grade: GradePreset) => void;
  setFrame: (centre: Vector2, aspect: number, radius: number, floorY: number) => void;
  setLight: (light: number) => void;
  setWater: (shimmer: number, murk: number, wide: boolean) => void;
  dispose: () => void;
  setTime: (time: number) => void;
}

const VERTEX = `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}
`;

const FRAGMENT = `
uniform vec2 uCenter;
uniform float uAspect;
uniform float uRadius;
uniform vec3 uInner;
uniform vec3 uOuter;
uniform vec3 uFloor;
uniform float uFloorY;
uniform float uLight;
uniform float uShimmer;
uniform float uMurk;
uniform float uWide;
uniform float uTime;
varying vec2 vUv;

float backdropHash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float backdropNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(backdropHash(i), backdropHash(i + vec2(1, 0)), f.x),
             mix(backdropHash(i + vec2(0, 1)), backdropHash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec2 offset = (vUv - uCenter) * vec2(uAspect, 1.0);
  float falloff = smoothstep(0.0, uRadius, length(offset));
  vec3 colour = mix(uOuter, mix(uInner, uOuter, falloff), uLight);
  vec2 floorOffset = (vec2(vUv.x, vUv.y) - vec2(uCenter.x, uFloorY)) * vec2(uAspect, 1.0);
  vec2 floorScaled = floorOffset / vec2(uRadius * 0.7, uRadius * 0.24);
  colour += uFloor * exp(-dot(floorScaled, floorScaled) * 1.6) * uLight;
  if (uShimmer > 0.0) {
    vec2 waterUv = vUv * vec2(uAspect, 1.0) * 2.6;
    float drift = uTime * 0.035;
    vec2 warp = vec2(
      backdropNoise(waterUv * 0.6 + vec2(drift, -drift * 0.7)),
      backdropNoise(waterUv * 0.6 + vec2(5.2 - drift * 0.8, 1.7 + drift))
    );
    float first = backdropNoise(waterUv + warp * 1.7 + vec2(drift * 1.4, drift * 0.5));
    float second = backdropNoise(waterUv * 1.13 + warp * 1.3 + vec2(-drift, drift * 1.2) + 3.7);
    float third = backdropNoise(waterUv * 0.87 - warp * 1.1 + vec2(drift * 0.8, -drift * 1.1) + 7.3);
    float caustic = pow(1.0 - abs(first - second), 8.0) * pow(1.0 - abs(second - third), 8.0);
    float upper = mix(smoothstep(0.38, 0.62, vUv.y), smoothstep(0.38, 0.55, vUv.x) * smoothstep(0.0, 0.5, vUv.y), uWide);
    colour += vec3(0.002, 0.0058, 0.0066) * caustic * upper * uShimmer;
    colour += vec3(0.0006, 0.0016, 0.0019) * upper * uShimmer;
  }
  if (uMurk > 0.0) {
    float cloud = backdropNoise(vUv * vec2(uAspect, 1.0) * 2.5 + vec2(uTime * 0.03, -uTime * 0.02));
    colour = mix(colour, vec3(0.022, 0.024, 0.016) * (0.6 + 0.8 * cloud), uMurk * 0.75);
  }
  gl_FragColor = vec4(colour, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (backdropHash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.015;
}
`;

export const createBackdrop = (): Backdrop => {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
  );
  const uniforms: BackdropUniforms = {
    uCenter: { value: new Vector2(0.5, 0.5) },
    uAspect: { value: 1 },
    uRadius: { value: 0.9 },
    uInner: { value: new Vector3() },
    uOuter: { value: new Vector3() },
    uFloor: { value: new Vector3() },
    uFloorY: { value: 0.3 },
    uLight: { value: 1 },
    uShimmer: { value: 0 },
    uMurk: { value: 0 },
    uWide: { value: 0 },
    uTime: { value: 0 },
  };
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;

  return {
    mesh,
    setGrade: (grade) => {
      uniforms.uInner.value.set(grade.inner[0], grade.inner[1], grade.inner[2]);
      uniforms.uOuter.value.set(grade.outer[0], grade.outer[1], grade.outer[2]);
      uniforms.uFloor.value.set(grade.floorGlow[0], grade.floorGlow[1], grade.floorGlow[2]);
    },
    setFrame: (centre, aspect, radius, floorY) => {
      uniforms.uCenter.value.copy(centre);
      uniforms.uAspect.value = aspect;
      uniforms.uRadius.value = radius;
      uniforms.uFloorY.value = floorY;
    },
    setLight: (light) => {
      uniforms.uLight.value = light;
    },
    setWater: (shimmer, murk, wide) => {
      uniforms.uShimmer.value = shimmer;
      uniforms.uMurk.value = murk;
      uniforms.uWide.value = wide ? 1 : 0;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
    setTime: (time) => {
      uniforms.uTime.value = time;
    },
  };
};
