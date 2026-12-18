import type { Plane } from 'three';
import { BufferAttribute, BufferGeometry, Mesh, Sphere, Vector3 } from 'three';
import { monumentAtlas } from './monument-atlas';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial } from './surface-material';
import type { SurfaceLook } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';

export interface MonumentNumeral {
  mesh: Mesh;
  material: SurfaceMaterial;
  setText: (text: string) => void;
  setFade: (fade: number) => void;
  width: () => number;
  dispose: () => void;
}

export interface MonumentOptions {
  height: number;
  look: SurfaceLook;
  shared: UberSharedUniforms;
  clip: Plane;
  align?: 'centre' | 'left';
}

const MAX_GLYPHS = 6;
const BEVEL_MM = 0.5;
const QUAD_INDICES = [0, 1, 2, 2, 1, 3];

export const createMonumentNumeral = ({
  height,
  look,
  shared,
  clip,
  align = 'centre',
}: MonumentOptions): MonumentNumeral => {
  const atlas = monumentAtlas();
  const material = createSurfaceMaterial(shared, clip, look);
  material.uniforms.uMask.value = atlas.texture;
  material.uniforms.uMaskOn.value = 1;
  material.uniforms.uMaskBevel.value = BEVEL_MM;
  const positions = new Float32Array(MAX_GLYPHS * 4 * 3);
  const uvs = new Float32Array(MAX_GLYPHS * 4 * 2);
  const normals = new Float32Array(MAX_GLYPHS * 4 * 3);
  const indices = new Uint16Array(MAX_GLYPHS * 6);
  for (let glyph = 0; glyph < MAX_GLYPHS; glyph += 1) {
    for (let corner = 0; corner < 4; corner += 1) {
      normals[(glyph * 4 + corner) * 3 + 2] = 1;
    }
    QUAD_INDICES.forEach((offset, index) => {
      indices[glyph * 6 + index] = glyph * 4 + offset;
    });
  }
  const geometry = new BufferGeometry();
  const positionAttribute = new BufferAttribute(positions, 3);
  const uvAttribute = new BufferAttribute(uvs, 2);
  geometry.setAttribute('position', positionAttribute);
  geometry.setAttribute('uv', uvAttribute);
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.setDrawRange(0, 0);
  geometry.boundingSphere = new Sphere(new Vector3(), height * 4);
  const mesh = new Mesh(geometry, material.material);
  mesh.name = 'monument';
  let current = '';
  let laidOut = '';
  let totalWidth = 0;
  let fade = 1;

  const layout = (): void => {
    if (!atlas.ready() || laidOut === current) {
      return;
    }
    laidOut = current;
    const scale = height / atlas.digitHeight();
    const pad = atlas.pad();
    const rowHeight = atlas.rowHeight();
    const chars = [...current].slice(0, MAX_GLYPHS);
    let advance = 0;
    for (const char of chars) {
      advance += atlas.glyph(char)?.advance ?? 0;
    }
    totalWidth = advance * scale;
    let pen = align === 'centre' ? -advance / 2 : 0;
    const bottom = -(pad + (rowHeight - 2 * pad - atlas.digitHeight())) - atlas.digitHeight() / 2;
    let count = 0;
    for (const char of chars) {
      const glyph = atlas.glyph(char);
      if (glyph === undefined) {
        continue;
      }
      const x0 = (pen - pad) * scale;
      const x1 = (pen - pad + glyph.cellWidth) * scale;
      const y0 = bottom * scale;
      const y1 = (bottom + rowHeight) * scale;
      const p = count * 12;
      positions.set([x0, y0, 0, x1, y0, 0, x0, y1, 0, x1, y1, 0], p);
      const u = count * 8;
      uvs.set([glyph.u0, glyph.v0, glyph.u1, glyph.v0, glyph.u0, glyph.v1, glyph.u1, glyph.v1], u);
      pen += glyph.advance;
      count += 1;
    }
    positionAttribute.needsUpdate = true;
    uvAttribute.needsUpdate = true;
    geometry.setDrawRange(0, count * 6);
  };

  const applyFade = (): void => {
    material.uniforms.uDissolve.value = fade;
  };

  const stopWaiting = atlas.whenReady(layout);

  return {
    mesh,
    material,
    setText: (text) => {
      current = text;
      layout();
    },
    setFade: (next) => {
      if (next === fade) {
        return;
      }
      fade = next;
      applyFade();
      mesh.visible = fade > 0.002;
    },
    width: () => totalWidth,
    dispose: () => {
      stopWaiting();
      geometry.dispose();
      material.material.dispose();
    },
  };
};
