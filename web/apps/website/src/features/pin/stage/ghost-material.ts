import type { IUniform, Matrix4, Plane } from 'three';
import { AdditiveBlending, Color, DoubleSide, ShaderMaterial, Vector3 } from 'three';
import type { UberSharedUniforms } from './uber-chunk';

interface GhostUniforms {
  [name: string]: IUniform<Color | Vector3 | Matrix4 | number>;
  uColor: IUniform<Color>;
  uOpacity: IUniform<number>;
  uCutOn: IUniform<number>;
  uCutAxis: IUniform<Vector3>;
  uCutPos: IUniform<number>;
  uCutKeep: IUniform<number>;
  uPinInverse: IUniform<Matrix4>;
}

export interface GhostMaterial {
  material: ShaderMaterial;
  uniforms: GhostUniforms;
}

const VERTEX = `
#include <common>
#include <clipping_planes_pars_vertex>
uniform mat4 uPinInverse;
varying vec3 vGhostNormal;
varying vec3 vGhostView;
varying vec3 vGhostPin;
void main() {
  #include <begin_vertex>
  #include <project_vertex>
  #include <clipping_planes_vertex>
  vGhostNormal = normalize(normalMatrix * normal);
  vGhostView = normalize(-mvPosition.xyz);
  vGhostPin = (uPinInverse * modelMatrix * vec4(transformed, 1.0)).xyz;
}
`;

const FRAGMENT = `
#include <common>
#include <clipping_planes_pars_fragment>
uniform vec3 uColor;
uniform float uOpacity;
uniform float uCutOn;
uniform vec3 uCutAxis;
uniform float uCutPos;
uniform float uCutKeep;
varying vec3 vGhostNormal;
varying vec3 vGhostView;
varying vec3 vGhostPin;
void main() {
  #include <clipping_planes_fragment>
  if (uCutOn > 0.5 && (dot(vGhostPin, uCutAxis) - uCutPos) * uCutKeep < 0.0) {
    discard;
  }
  float facing = abs(dot(normalize(vGhostNormal), normalize(vGhostView)));
  float glow = pow(1.0 - facing, 2.4) * 0.9 + 0.03;
  gl_FragColor = vec4(uColor * glow * uOpacity, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const GHOST_WARM: readonly [number, number, number] = [1, 0.86, 0.66];

export const createGhostMaterial = (shared: UberSharedUniforms, clip: Plane): GhostMaterial => {
  const uniforms: GhostUniforms = {
    uColor: { value: new Color(GHOST_WARM[0], GHOST_WARM[1], GHOST_WARM[2]) },
    uOpacity: { value: 1 },
    uCutOn: { value: 0 },
    uCutAxis: { value: new Vector3(1, 0, 0) },
    uCutPos: { value: 0 },
    uCutKeep: { value: 1 },
    uPinInverse: shared.uPinInverse,
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    clipping: true,
  });
  material.clippingPlanes = [clip];
  return { material, uniforms };
};
