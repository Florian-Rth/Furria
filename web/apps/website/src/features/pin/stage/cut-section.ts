import type { Mesh } from 'three';
import { Vector3 } from 'three';

export const CUT_BINS = 48;

export interface CutProfile {
  centreY: number;
  centreZ: number;
  radii: Float32Array;
}

export interface CutTable {
  fromX: number;
  step: number;
  profiles: readonly (CutProfile | null)[];
}

interface SliceHits {
  ys: number[];
  zs: number[];
}

const crossEdge = (from: Vector3, to: Vector3, cutX: number, hits: SliceHits): void => {
  if ((from.x - cutX) * (to.x - cutX) >= 0) {
    return;
  }
  const along = (cutX - from.x) / (to.x - from.x);
  hits.ys.push(from.y + along * (to.y - from.y));
  hits.zs.push(from.z + along * (to.z - from.z));
};

const profileOf = (hits: SliceHits): CutProfile | null => {
  const count = hits.ys.length;
  if (count < 6) {
    return null;
  }
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  let minZ = Number.POSITIVE_INFINITY;
  let maxZ = Number.NEGATIVE_INFINITY;
  for (let index = 0; index < count; index += 1) {
    const y = hits.ys[index] ?? 0;
    const z = hits.zs[index] ?? 0;
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }
  const centreY = (minY + maxY) / 2;
  const centreZ = (minZ + maxZ) / 2;
  const radii = new Float32Array(CUT_BINS);
  for (let index = 0; index < count; index += 1) {
    const dy = (hits.ys[index] ?? 0) - centreY;
    const dz = (hits.zs[index] ?? 0) - centreZ;
    const angle = Math.atan2(dy, dz);
    const bin = Math.floor(((angle + Math.PI) / (2 * Math.PI)) * CUT_BINS) % CUT_BINS;
    radii[bin] = Math.max(radii[bin] ?? 0, Math.hypot(dy, dz));
  }
  for (let pass = 0; pass < CUT_BINS; pass += 1) {
    let filled = true;
    for (let bin = 0; bin < CUT_BINS; bin += 1) {
      if ((radii[bin] ?? 0) > 0) {
        continue;
      }
      filled = false;
      const before = radii[(bin + CUT_BINS - 1) % CUT_BINS] ?? 0;
      const after = radii[(bin + 1) % CUT_BINS] ?? 0;
      radii[bin] = before > 0 && after > 0 ? (before + after) / 2 : Math.max(before, after);
    }
    if (filled) {
      break;
    }
  }
  return { centreY, centreZ, radii };
};

export const measureCutTable = (
  metal: Mesh,
  fromX: number,
  toX: number,
  step: number,
): CutTable => {
  const slices = Math.max(1, Math.round((toX - fromX) / step) + 1);
  const hits: SliceHits[] = Array.from({ length: slices }, () => ({ ys: [], zs: [] }));
  const positions = metal.geometry.getAttribute('position');
  const { index } = metal.geometry;
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const count = index === null ? positions.count : index.count;
  for (let triangle = 0; triangle + 2 < count; triangle += 3) {
    const ia = index === null ? triangle : index.getX(triangle);
    const ib = index === null ? triangle + 1 : index.getX(triangle + 1);
    const ic = index === null ? triangle + 2 : index.getX(triangle + 2);
    a.set(positions.getX(ia), positions.getY(ia), positions.getZ(ia)).applyMatrix4(metal.matrix);
    b.set(positions.getX(ib), positions.getY(ib), positions.getZ(ib)).applyMatrix4(metal.matrix);
    c.set(positions.getX(ic), positions.getY(ic), positions.getZ(ic)).applyMatrix4(metal.matrix);
    const low = Math.min(a.x, b.x, c.x);
    const high = Math.max(a.x, b.x, c.x);
    if (high < fromX || low > toX) {
      continue;
    }
    const first = Math.max(0, Math.ceil((low - fromX) / step));
    const last = Math.min(slices - 1, Math.floor((high - fromX) / step));
    for (let slice = first; slice <= last; slice += 1) {
      const target = hits[slice];
      if (target === undefined) {
        continue;
      }
      const cutX = fromX + slice * step;
      crossEdge(a, b, cutX, target);
      crossEdge(b, c, cutX, target);
      crossEdge(c, a, cutX, target);
    }
  }
  return { fromX, step, profiles: hits.map(profileOf) };
};

export const profileAt = (table: CutTable, cutX: number, into: CutProfile): boolean => {
  const position = (cutX - table.fromX) / table.step;
  const lower = Math.floor(position);
  const below = table.profiles[Math.max(0, Math.min(table.profiles.length - 1, lower))];
  const above = table.profiles[Math.max(0, Math.min(table.profiles.length - 1, lower + 1))];
  if (below === null || below === undefined || above === null || above === undefined) {
    return false;
  }
  if (position < -0.001 || position > table.profiles.length - 1 + 0.001) {
    return false;
  }
  const t = Math.min(1, Math.max(0, position - lower));
  into.centreY = below.centreY + (above.centreY - below.centreY) * t;
  into.centreZ = below.centreZ + (above.centreZ - below.centreZ) * t;
  for (let bin = 0; bin < CUT_BINS; bin += 1) {
    const from = below.radii[bin] ?? 0;
    const to = above.radii[bin] ?? 0;
    into.radii[bin] = from + (to - from) * t;
  }
  return true;
};
