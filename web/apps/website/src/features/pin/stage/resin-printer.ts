import type { BufferGeometry, Material, Plane } from 'three';
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  PlaneGeometry,
  Mesh as ThreeMesh,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { GlowMaterial } from './glow-material';
import { createGlowMaterial } from './glow-material';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial } from './surface-material';
import type { SurfaceLook } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';

export const VAT_FLOOR_Y = 0;
export const RESIN_Y = 6;
export const VAT_CENTRE_Z = -25;
export const VAT_TOP_Y = 10;
const VAT_HALF_X = 140;
const VAT_HALF_Z = 47;
const VAT_WALL = 5;
const VAT_BOTTOM_Y = -3;
const BASE_HALF_X = 172;
const BASE_FRONT_Z = 62;
const BASE_BACK_Z = -128;
const BASE_BOTTOM_Y = -84;
const TOWER_HALF_X = 34;
const TOWER_FRONT_Z = -100;
const TOWER_TOP_Y = 330;
const ROD_X = 20;
const ROD_Z = TOWER_FRONT_Z + 7;
const MOUNT_HEIGHT = 12;
const BEAM_HEIGHT = 14;
const HOOD_HALF_X = 178;
const HOOD_FRONT_Z = 66;
const HOOD_BACK_Z = -134;
const HOOD_TOP_Y = 348;
const HOOD_LIFT = 520;
const HOOD_OPACITY = 0.24;

const BODY_LOOK: SurfaceLook = {
  color: [0.03, 0.031, 0.035],
  metalness: 0.7,
  roughness: 0.36,
  envIntensity: 1,
};
const VAT_LOOK: SurfaceLook = {
  color: [0.16, 0.165, 0.175],
  metalness: 1,
  roughness: 0.26,
  envIntensity: 1,
};
const STEEL_LOOK: SurfaceLook = {
  color: [0.82, 0.82, 0.84],
  metalness: 1,
  roughness: 0.1,
  envIntensity: 1.3,
};
const GLASS_LOOK: SurfaceLook = {
  color: [0.01, 0.011, 0.014],
  metalness: 0,
  roughness: 0.03,
  envIntensity: 1.5,
};
const RESIN_LOOK: SurfaceLook = {
  color: [0.012, 0.012, 0.014],
  metalness: 0,
  roughness: 0.03,
  envIntensity: 1,
};
const HOOD_LOOK: SurfaceLook = {
  color: [0.95, 0.4, 0.04],
  metalness: 0,
  roughness: 0.05,
  envIntensity: 1.3,
};

const EDGE_WARM = new Color(1, 0.86, 0.68);
const UV_VIOLET = new Color(0.62, 0.36, 1.6);
const HOOD_EDGE = new Color(1, 0.52, 0.12);
const HOOD_GLOW = new Color(0.36, 0.13, 0.01);
const RIM_COOL = new Color(0.75, 0.82, 1);
const UV_PULSE = new Color(0.34, 0.18, 0.9);
const PANEL_GLOW = new Color(0.5, 0.62, 0.8);

export interface PrinterFrame {
  plateTop: number;
  hood: number;
  edge: number;
  flash: number;
  rim: number;
}

export interface ResinPrinter {
  group: Group;
  update: (frame: PrinterFrame) => void;
  dispose: () => void;
}

interface Strip {
  mesh: ThreeMesh;
  glow: GlowMaterial;
  weight: number;
}

type Corner = readonly [number, number, number];

const unclipped = (shared: UberSharedUniforms, clip: Plane, look: SurfaceLook): SurfaceMaterial => {
  const surface = createSurfaceMaterial(shared, clip, look);
  surface.material.clippingPlanes = [];
  return surface;
};

export const createResinPrinter = (shared: UberSharedUniforms, clip: Plane): ResinPrinter => {
  const group = new Group();
  group.name = 'resin-printer';
  const geometries: BufferGeometry[] = [];
  const body = unclipped(shared, clip, BODY_LOOK);
  const vat = unclipped(shared, clip, VAT_LOOK);
  const steel = unclipped(shared, clip, STEEL_LOOK);
  const glass = unclipped(shared, clip, GLASS_LOOK);
  const resin = unclipped(shared, clip, RESIN_LOOK);
  resin.material.transparent = true;
  resin.material.opacity = 0.9;
  resin.material.depthWrite = false;
  const hood = unclipped(shared, clip, HOOD_LOOK);
  hood.material.transparent = true;
  hood.material.opacity = HOOD_OPACITY;
  hood.material.depthWrite = false;
  const surfaces = [body, vat, steel, glass, resin, hood];
  const lit = [body, vat, steel, glass];

  const rounded = (material: Material, min: Corner, max: Corner, radius: number): ThreeMesh => {
    const geometry = new RoundedBoxGeometry(
      max[0] - min[0],
      max[1] - min[1],
      max[2] - min[2],
      2,
      radius,
    );
    geometries.push(geometry);
    const mesh = new ThreeMesh(geometry, material);
    mesh.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
    return mesh;
  };

  const rod = (material: Material, x: number, radius: number, from: number, to: number) => {
    const geometry = new CylinderGeometry(radius, radius, to - from, 16, 1);
    geometries.push(geometry);
    const mesh = new ThreeMesh(geometry, material);
    mesh.position.set(x, (from + to) / 2, ROD_Z);
    return mesh;
  };

  const vatFront = VAT_CENTRE_Z + VAT_HALF_Z;
  const vatBack = VAT_CENTRE_Z - VAT_HALF_Z;
  const outerX = VAT_HALF_X + VAT_WALL;
  group.add(
    rounded(
      body.material,
      [-BASE_HALF_X, BASE_BOTTOM_Y, BASE_BACK_Z],
      [BASE_HALF_X, VAT_BOTTOM_Y, BASE_FRONT_Z],
      7,
    ),
    rounded(
      vat.material,
      [-outerX, VAT_BOTTOM_Y, vatFront],
      [outerX, VAT_TOP_Y, vatFront + VAT_WALL],
      1.6,
    ),
    rounded(
      vat.material,
      [-outerX, VAT_BOTTOM_Y, vatBack - VAT_WALL],
      [outerX, VAT_TOP_Y, vatBack],
      1.6,
    ),
    rounded(
      vat.material,
      [-outerX, VAT_BOTTOM_Y, vatBack],
      [-VAT_HALF_X, VAT_TOP_Y, vatFront],
      1.6,
    ),
    rounded(vat.material, [VAT_HALF_X, VAT_BOTTOM_Y, vatBack], [outerX, VAT_TOP_Y, vatFront], 1.6),
    rounded(
      body.material,
      [-TOWER_HALF_X, VAT_BOTTOM_Y - 2, BASE_BACK_Z + 4],
      [TOWER_HALF_X, TOWER_TOP_Y, TOWER_FRONT_Z],
      5,
    ),
    rounded(glass.material, [96, -58, BASE_FRONT_Z - 1], [150, -26, BASE_FRONT_Z + 0.6], 1.2),
    rod(steel.material, -ROD_X, 4, 8, TOWER_TOP_Y - 8),
    rod(steel.material, ROD_X, 4, 8, TOWER_TOP_Y - 8),
    rod(vat.material, 0, 2.6, 8, TOWER_TOP_Y - 8),
  );

  const carriage = new Group();
  carriage.add(
    rounded(body.material, [-34, -20, TOWER_FRONT_Z + 1], [34, 20, TOWER_FRONT_Z + 15], 3),
    rounded(
      body.material,
      [-26, -BEAM_HEIGHT / 2, TOWER_FRONT_Z + 12],
      [26, BEAM_HEIGHT / 2, VAT_CENTRE_Z + 10],
      3,
    ),
    rounded(
      body.material,
      [-18, -BEAM_HEIGHT / 2 - MOUNT_HEIGHT, VAT_CENTRE_Z - 14],
      [18, -BEAM_HEIGHT / 2 + 1, VAT_CENTRE_Z + 14],
      4,
    ),
  );
  group.add(carriage);

  const resinPlane = new PlaneGeometry(VAT_HALF_X * 2, VAT_HALF_Z * 2);
  geometries.push(resinPlane);
  const resinMesh = new ThreeMesh(resinPlane, resin.material);
  resinMesh.rotation.x = -Math.PI / 2;
  resinMesh.position.set(0, RESIN_Y, VAT_CENTRE_Z);
  resinMesh.renderOrder = 2;
  group.add(resinMesh);

  const hoodGroup = new Group();
  const hoodMin: Corner = [-HOOD_HALF_X, VAT_BOTTOM_Y, HOOD_BACK_Z];
  const hoodMax: Corner = [HOOD_HALF_X, HOOD_TOP_Y, HOOD_FRONT_Z];
  const hoodMesh = rounded(hood.material, hoodMin, hoodMax, 8);
  hoodMesh.renderOrder = 6;
  const hoodFrame = new BoxGeometry(
    hoodMax[0] - hoodMin[0],
    hoodMax[1] - hoodMin[1],
    hoodMax[2] - hoodMin[2],
  );
  const hoodEdgesGeometry = new EdgesGeometry(hoodFrame);
  hoodFrame.dispose();
  const hoodEdgeMaterial = new LineBasicMaterial({
    color: HOOD_EDGE,
    transparent: true,
    depthWrite: false,
  });
  const hoodEdges = new LineSegments(hoodEdgesGeometry, hoodEdgeMaterial);
  hoodEdges.position.copy(hoodMesh.position);
  hoodEdges.renderOrder = 7;
  const hoodShade = createGlowMaterial('radial', HOOD_GLOW.clone());
  const hoodShadePlane = new PlaneGeometry(HOOD_HALF_X * 2.8, HOOD_TOP_Y * 1.4);
  geometries.push(hoodShadePlane);
  const hoodShadeMesh = new ThreeMesh(hoodShadePlane, hoodShade.material);
  hoodShadeMesh.position.set(0, HOOD_TOP_Y * 0.42, HOOD_BACK_Z - 4);
  hoodShadeMesh.renderOrder = 1;
  hoodGroup.add(hoodShadeMesh, hoodMesh, hoodEdges);
  group.add(hoodGroup);

  const stripOf = (
    color: Color,
    width: number,
    height: number,
    weight: number,
    place: (mesh: ThreeMesh) => void,
  ): Strip => {
    const geometry = new PlaneGeometry(width, height);
    geometries.push(geometry);
    const glow = createGlowMaterial('band', color.clone(), 0.1);
    const mesh = new ThreeMesh(geometry, glow.material);
    mesh.renderOrder = 5;
    place(mesh);
    group.add(mesh);
    return { mesh, glow, weight };
  };

  const edgeStrips: Strip[] = [
    stripOf(EDGE_WARM, BASE_HALF_X * 2 - 10, 7, 0.9, (mesh) => {
      mesh.position.set(0, VAT_BOTTOM_Y - 3, BASE_FRONT_Z + 0.4);
    }),
    stripOf(EDGE_WARM, outerX * 2, 4, 0.5, (mesh) => {
      mesh.position.set(0, VAT_TOP_Y - 0.6, vatFront + VAT_WALL + 0.3);
    }),
    stripOf(EDGE_WARM, TOWER_TOP_Y - VAT_BOTTOM_Y - 16, 6, 0.6, (mesh) => {
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(-TOWER_HALF_X + 2, (TOWER_TOP_Y + VAT_BOTTOM_Y) / 2, TOWER_FRONT_Z + 0.4);
    }),
    stripOf(EDGE_WARM, TOWER_TOP_Y - VAT_BOTTOM_Y - 16, 6, 0.6, (mesh) => {
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(TOWER_HALF_X - 2, (TOWER_TOP_Y + VAT_BOTTOM_Y) / 2, TOWER_FRONT_Z + 0.4);
    }),
    stripOf(PANEL_GLOW, 44, 3, 0.45, (mesh) => {
      mesh.position.set(123, -48, BASE_FRONT_Z + 0.8);
    }),
  ];
  const uvStrips: Strip[] = [
    stripOf(UV_VIOLET, BASE_HALF_X * 2 - 40, 10, 0.8, (mesh) => {
      mesh.position.set(0, VAT_BOTTOM_Y - 9, BASE_FRONT_Z + 0.5);
    }),
    stripOf(UV_VIOLET, VAT_HALF_X * 2, 8, 0.5, (mesh) => {
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, RESIN_Y + 0.15, vatFront - 4);
    }),
  ];

  const update = (frame: PrinterFrame): void => {
    carriage.position.y = frame.plateTop + MOUNT_HEIGHT + BEAM_HEIGHT / 2 - 1;
    hoodGroup.position.y = frame.hood * frame.hood * HOOD_LIFT;
    hoodGroup.visible = frame.hood < 0.999;
    const hoodFade = 1 - frame.hood;
    hood.material.opacity = HOOD_OPACITY * hoodFade;
    hoodEdgeMaterial.opacity = 0.6 * hoodFade * frame.edge;
    hoodShade.uniforms.uOpacity.value = 0.42 * hoodFade * frame.edge;
    for (const strip of edgeStrips) {
      strip.glow.uniforms.uOpacity.value = strip.weight * frame.edge;
    }
    for (const strip of uvStrips) {
      strip.glow.uniforms.uOpacity.value = strip.weight * frame.flash;
      strip.mesh.visible = frame.flash > 0.002;
    }
    for (const surface of lit) {
      surface.uniforms.uRimAmount.value = frame.rim;
      surface.uniforms.uRimColor.value.copy(RIM_COOL);
      surface.uniforms.uPulse.value = 0.04 * frame.flash;
      surface.uniforms.uPulseColor.value.copy(UV_PULSE);
    }
    resin.uniforms.uPulse.value = 0.2 * frame.flash;
    resin.uniforms.uPulseColor.value.copy(UV_PULSE);
    resin.uniforms.uRimAmount.value = 0.5 * frame.edge;
    resin.uniforms.uRimColor.value.copy(EDGE_WARM);
    hood.uniforms.uRimAmount.value = 1.1 * hoodFade * frame.edge;
    hood.uniforms.uRimColor.value.copy(HOOD_EDGE);
  };

  return {
    group,
    update,
    dispose: () => {
      for (const geometry of geometries) {
        geometry.dispose();
      }
      hoodEdgesGeometry.dispose();
      hoodEdgeMaterial.dispose();
      hoodShade.material.dispose();
      for (const strip of [...edgeStrips, ...uvStrips]) {
        strip.glow.material.dispose();
      }
      for (const surface of surfaces) {
        surface.material.dispose();
      }
    },
  };
};
