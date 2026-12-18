import type { IUniform } from 'three';
import { Color, DoubleSide, NormalBlending, ShaderMaterial, Vector3 } from 'three';

interface GlassUniforms {
  [name: string]: IUniform<Color | Vector3 | number>;
  uTint: IUniform<Color>;
  uOpacity: IUniform<number>;
  uLight: IUniform<Vector3>;
  uGlow: IUniform<Color>;
}

interface LiquidUniforms {
  [name: string]: IUniform<Color | Vector3 | number>;
  uColor: IUniform<Color>;
  uOpacity: IUniform<number>;
  uGlow: IUniform<number>;
  uHot: IUniform<Vector3>;
  uHotColor: IUniform<Color>;
  uTime: IUniform<number>;
  uLight: IUniform<Vector3>;
}

export interface GlassMaterial {
  material: ShaderMaterial;
  uniforms: GlassUniforms;
}

export interface LiquidMaterial {
  material: ShaderMaterial;
  uniforms: LiquidUniforms;
}

const VERTEX = `
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const GLASS_FRAGMENT = `
uniform vec3 uTint;
uniform float uOpacity;
uniform vec3 uLight;
uniform vec3 uGlow;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
  vec3 toEye = normalize(cameraPosition - vWorld);
  vec3 normal = normalize(vNormal);
  float facing = abs(dot(normal, toEye));
  float fresnel = pow(1.0 - facing, 4.0);
  vec2 edge = abs(vUv * 2.0 - 1.0);
  float rim = smoothstep(0.965, 0.995, max(edge.x, edge.y));
  vec3 reflected = reflect(-toEye, normal * sign(dot(normal, toEye)));
  float glint = pow(max(dot(reflected, uLight), 0.0), 60.0);
  float streak = exp(-pow((vUv.x - 0.22) * 9.0, 2.0)) * 0.35 + exp(-pow((vUv.x - 0.3) * 40.0, 2.0)) * 0.4;
  vec3 colour = uTint * (0.05 + 0.9 * fresnel + 0.7 * rim + streak * (0.3 + fresnel)) + glint * vec3(1.6) + uGlow * (0.4 + fresnel);
  float alpha = clamp(0.05 + 0.55 * fresnel + 0.6 * rim + 0.25 * streak + glint, 0.0, 1.0);
  gl_FragColor = vec4(colour, alpha * uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const LIQUID_FRAGMENT = `
uniform vec3 uColor;
uniform float uOpacity;
uniform float uGlow;
uniform vec3 uHot;
uniform vec3 uHotColor;
uniform float uTime;
uniform vec3 uLight;
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
  vec3 toEye = normalize(cameraPosition - vWorld);
  vec3 normal = normalize(vNormal);
  float facing = abs(dot(normal, toEye));
  float fresnel = pow(1.0 - facing, 3.0);
  float top = smoothstep(0.6, 0.9, normal.y);
  float ripple = sin(vWorld.x * 0.21 + uTime * 1.3) * sin(vWorld.z * 0.27 - uTime * 0.9)
    + 0.5 * sin((vWorld.x + vWorld.z) * 0.53 + uTime * 2.1);
  vec3 reflected = reflect(-toEye, normalize(normal + vec3(ripple * 0.06, 0.0, ripple * 0.05) * top));
  float sheen = pow(max(dot(reflected, uLight), 0.0), 24.0) * top;
  float depth = clamp((vWorld.y - uHot.y + 80.0) / 160.0, 0.0, 1.0);
  float heat = exp(-dot(vWorld - uHot, vWorld - uHot) / 2600.0);
  vec2 edge = abs(vUv * 2.0 - 1.0);
  float meniscus = top * smoothstep(0.93, 0.995, max(edge.x, edge.y));
  vec3 body = uColor * (0.22 + 0.35 * depth + 0.5 * fresnel);
  vec3 colour = body * (1.0 + 1.6 * uGlow) + uHotColor * heat * uGlow * 1.4
    + vec3(1.3) * sheen + uColor * meniscus * 1.6 + uColor * top * 0.35;
  float alpha = clamp(0.24 + 0.32 * fresnel + 0.25 * top + 0.4 * sheen + 0.25 * heat * uGlow, 0.0, 0.9);
  gl_FragColor = vec4(colour, alpha * uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const createGlassMaterial = (): GlassMaterial => {
  const uniforms: GlassUniforms = {
    uTint: { value: new Color(0.62, 0.74, 0.82) },
    uOpacity: { value: 1 },
    uLight: { value: new Vector3(0.4, 0.7, 0.6).normalize() },
    uGlow: { value: new Color(0, 0, 0) },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: GLASS_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    side: DoubleSide,
  });
  return { material, uniforms };
};

export const createLiquidMaterial = (color: Color): LiquidMaterial => {
  const uniforms: LiquidUniforms = {
    uColor: { value: color.clone() },
    uOpacity: { value: 1 },
    uGlow: { value: 0 },
    uHot: { value: new Vector3() },
    uHotColor: { value: color.clone() },
    uTime: { value: 0 },
    uLight: { value: new Vector3(0.4, 0.7, 0.6).normalize() },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: LIQUID_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    side: DoubleSide,
  });
  return { material, uniforms };
};
