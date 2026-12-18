import type { IUniform, Texture } from 'three';
import {
  Color,
  DoubleSide,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
} from 'three';
import pictureUrl from '../assets/first-picture.webp?url';

export const PICTURE_WIDTH = 43;
const PICTURE_ASPECT = 1232 / 593;
export const PICTURE_HEIGHT = PICTURE_WIDTH / PICTURE_ASPECT;
const DOT_PITCH = 0.35;

interface PictureUniforms {
  [name: string]: IUniform<Texture | Vector2 | Color | number | null>;
  uMap: IUniform<Texture | null>;
  uSize: IUniform<Vector2>;
  uPitch: IUniform<number>;
  uOpacity: IUniform<number>;
  uSaturation: IUniform<number>;
  uDrain: IUniform<number>;
  uHalftone: IUniform<number>;
  uScan: IUniform<number>;
  uTime: IUniform<number>;
  uPaper: IUniform<Color>;
}

export interface PictureState {
  opacity: number;
  saturation: number;
  drain: number;
  halftone: number;
  time: number;
}

export interface PicturePlane {
  mesh: Mesh;
  set: (state: PictureState) => void;
  dispose: () => void;
}

const VERTEX = `
varying vec2 vPictureUv;
void main() {
  vPictureUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT = `
uniform sampler2D uMap;
uniform vec2 uSize;
uniform float uPitch;
uniform float uOpacity;
uniform float uSaturation;
uniform float uDrain;
uniform float uHalftone;
uniform float uScan;
uniform float uTime;
uniform vec3 uPaper;
varying vec2 vPictureUv;
void main() {
  vec4 texel = texture2D(uMap, vPictureUv);
  vec3 colour = texel.rgb;
  float luminance = dot(colour, vec3(0.2126, 0.7152, 0.0722));
  colour = mix(vec3(luminance), colour, uSaturation);
  vec2 millimetres = vPictureUv * uSize;
  vec2 cell = fract(millimetres / uPitch) - 0.5;
  float radius = sqrt(clamp(luminance * 1.6, 0.0, 1.0)) * 0.62;
  float aa = fwidth(length(cell)) * 1.2;
  float dotMask = 1.0 - smoothstep(radius - aa, radius + aa, length(cell));
  colour *= mix(1.0, 0.06 + 1.3 * dotMask, uHalftone);
  float scan = sin(vPictureUv.y * 420.0 - uTime * 3.0) * 0.5 + 0.5;
  colour *= 1.0 - uScan * 0.04 * scan;
  vec3 drained = uPaper + vec3(luminance) * 0.15;
  colour = mix(colour, drained, uDrain);
  gl_FragColor = vec4(colour, texel.a * uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export interface PictureMaterial {
  material: ShaderMaterial;
  uniforms: PictureUniforms;
}

export const createPictureMaterial = (): PictureMaterial => {
  const uniforms: PictureUniforms = {
    uMap: { value: null },
    uSize: { value: new Vector2(PICTURE_WIDTH, PICTURE_HEIGHT) },
    uPitch: { value: DOT_PITCH },
    uOpacity: { value: 0 },
    uSaturation: { value: 0.7 },
    uDrain: { value: 0 },
    uHalftone: { value: 1 },
    uScan: { value: 1 },
    uTime: { value: 0 },
    uPaper: { value: new Color(0.05, 0.047, 0.043) },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  return { material, uniforms };
};

export const createPicturePlane = (): PicturePlane => {
  const { material, uniforms } = createPictureMaterial();
  const texture = new TextureLoader().load(pictureUrl, (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
    loaded.anisotropy = 4;
    loaded.needsUpdate = true;
  });
  texture.colorSpace = SRGBColorSpace;
  uniforms.uMap.value = texture;
  const mesh = new Mesh(new PlaneGeometry(PICTURE_WIDTH, PICTURE_HEIGHT), material);
  mesh.renderOrder = 1;

  return {
    mesh,
    set: (state) => {
      uniforms.uOpacity.value = state.opacity;
      uniforms.uSaturation.value = state.saturation;
      uniforms.uDrain.value = state.drain;
      uniforms.uHalftone.value = state.halftone;
      uniforms.uTime.value = state.time;
    },
    dispose: () => {
      texture.dispose();
      material.dispose();
      mesh.geometry.dispose();
    },
  };
};
