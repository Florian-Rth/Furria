import type { BufferGeometry } from 'three';
import { Box2, BufferAttribute, Color, BufferGeometry as Geometry, Mesh, Vector2 } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import traceSvg from '../assets/masks-trace.svg?raw';
import type { GlowMaterial } from './glow-material';
import { createGlowMaterial } from './glow-material';

export interface LineArtTarget {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface LineArt {
  mesh: Mesh;
  glow: GlowMaterial;
  setDrawn: (progress: number) => void;
  dispose: () => void;
}

const STROKE_WIDTH = 1.35;
const ARC_DIVISIONS = 12;
const LINE_GOLD = new Color(1, 0.74, 0.36).multiplyScalar(1.6);

const strokesOf = (): BufferGeometry[] => {
  const data = new SVGLoader().parse(traceSvg);
  const style = SVGLoader.getStrokeStyle(STROKE_WIDTH, '#ffffff', 'round', 'round', 4);
  const strokes: BufferGeometry[] = [];
  for (const path of data.paths) {
    for (const subPath of path.subPaths) {
      const stroke = SVGLoader.pointsToStroke(subPath.getPoints(), style, ARC_DIVISIONS);
      if (stroke !== null) {
        strokes.push(stroke);
      }
    }
  }
  return strokes;
};

export const createLineArt = (target: LineArtTarget): LineArt => {
  const strokes = strokesOf();
  const bounds = new Box2();
  let total = 0;
  for (const stroke of strokes) {
    const positions = stroke.getAttribute('position');
    total += positions.count;
    for (let index = 0; index < positions.count; index += 1) {
      bounds.expandByPoint(new Vector2(positions.getX(index), positions.getY(index)));
    }
  }
  const scale = Math.min(
    (target.maxX - target.minX) / (bounds.max.x - bounds.min.x),
    (target.maxY - target.minY) / (bounds.max.y - bounds.min.y),
  );
  const offsetX = (target.minX + target.maxX) / 2;
  const offsetY = (target.minY + target.maxY) / 2;
  const centreX = (bounds.min.x + bounds.max.x) / 2;
  const centreY = (bounds.min.y + bounds.max.y) / 2;
  const merged = new Float32Array(total * 3);
  let cursor = 0;
  for (const stroke of strokes) {
    const positions = stroke.getAttribute('position');
    for (let index = 0; index < positions.count; index += 1) {
      merged[cursor] = offsetX + (positions.getX(index) - centreX) * scale;
      merged[cursor + 1] = offsetY - (positions.getY(index) - centreY) * scale;
      merged[cursor + 2] = 0;
      cursor += 3;
    }
    stroke.dispose();
  }
  const geometry = new Geometry();
  geometry.setAttribute('position', new BufferAttribute(merged, 3));
  const glow = createGlowMaterial('flat', LINE_GOLD.clone());
  const mesh = new Mesh(geometry, glow.material);
  mesh.renderOrder = 2;
  const triangles = total / 3;

  return {
    mesh,
    glow,
    setDrawn: (progress) => {
      geometry.setDrawRange(0, Math.round(triangles * Math.min(1, Math.max(0, progress))) * 3);
    },
    dispose: () => {
      geometry.dispose();
      glow.material.dispose();
    },
  };
};
