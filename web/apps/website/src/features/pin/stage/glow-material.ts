import type { IUniform } from 'three';
import { AdditiveBlending, type Color, DoubleSide, NormalBlending, ShaderMaterial } from 'three';

export const GLOW_SHAPES = {
  radial: 0,
  band: 1,
  square: 2,
  ring: 3,
  flat: 4,
  streak: 5,
  star: 6,
} as const;

export type GlowShape = keyof typeof GLOW_SHAPES;

interface GlowUniforms {
  [name: string]: IUniform<Color | number>;
  uColor: IUniform<Color>;
  uOpacity: IUniform<number>;
  uShape: IUniform<number>;
  uSoft: IUniform<number>;
  uAlphaMode: IUniform<number>;
}

export interface GlowMaterial {
  material: ShaderMaterial;
  uniforms: GlowUniforms;
}

const VERTEX = `
varying vec2 vGlowUv;
void main() {
  vGlowUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT = `
uniform vec3 uColor;
uniform float uOpacity;
uniform float uShape;
uniform float uSoft;
uniform float uAlphaMode;
varying vec2 vGlowUv;
void main() {
  vec2 p = vGlowUv * 2.0 - 1.0;
  float glow;
  if (uShape < 0.5) {
    float r = length(p);
    glow = exp(-r * r * 4.0) * (1.0 - smoothstep(0.85, 1.0, r));
  } else if (uShape < 1.5) {
    float across = 1.0 - smoothstep(0.0, 1.0, abs(p.y));
    float along = 1.0 - smoothstep(1.0 - uSoft, 1.0, abs(p.x));
    glow = across * across * along;
  } else if (uShape < 2.5) {
    vec2 d = abs(p);
    float edge = max(d.x, d.y);
    float core = 1.0 - smoothstep(uSoft - 0.015, uSoft, edge);
    float fall = 1.0 - smoothstep(uSoft, 1.0, edge);
    glow = max(core, fall * fall * 0.45);
  } else if (uShape < 3.5) {
    float r = length(p);
    float line = exp(-pow((r - 0.8) / max(uSoft, 0.002), 2.0));
    float inner = smoothstep(0.35, 0.8, r) * (1.0 - smoothstep(0.78, 0.8, r)) * 0.14;
    glow = (line + inner) * (1.0 - smoothstep(0.95, 1.0, r));
  } else if (uShape < 4.5) {
    glow = 1.0;
  } else if (uShape > 5.5) {
    float r = length(p);
    float spikes = exp(-p.y * p.y * 900.0) * exp(-abs(p.x) * 3.2) + exp(-p.x * p.x * 900.0) * exp(-abs(p.y) * 4.5) * 0.7;
    glow = (spikes + exp(-r * r * 60.0) * 1.2 + exp(-r * r * 9.0) * 0.12) * (1.0 - smoothstep(0.9, 1.0, r));
  } else {
    float taper = exp(-p.x * p.x * 5.0);
    glow = (exp(-p.y * p.y * 14.0) * 0.35 + exp(-p.y * p.y * 160.0)) * taper * (1.0 - smoothstep(0.96, 1.0, abs(p.y)));
  }
  vec3 colour = mix(uColor * glow * uOpacity, uColor, uAlphaMode);
  gl_FragColor = vec4(colour, mix(1.0, glow * uOpacity, uAlphaMode));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const createShadeMaterial = (color: Color): GlowMaterial => {
  const shade = createGlowMaterial('radial', color);
  shade.uniforms.uAlphaMode.value = 1;
  shade.material.blending = NormalBlending;
  return shade;
};

export const createGlowMaterial = (shape: GlowShape, color: Color, soft = 0.2): GlowMaterial => {
  const uniforms: GlowUniforms = {
    uColor: { value: color },
    uOpacity: { value: 1 },
    uShape: { value: GLOW_SHAPES[shape] },
    uSoft: { value: soft },
    uAlphaMode: { value: 0 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  });
  return { material, uniforms };
};
