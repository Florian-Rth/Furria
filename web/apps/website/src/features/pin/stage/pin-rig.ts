import type { Material, Object3D } from 'three';
import {
  Box3,
  DoubleSide,
  Euler,
  Group,
  Mesh,
  MeshStandardMaterial,
  Plane,
  Quaternion,
  Vector3,
} from 'three';
import type { StagePose } from '../engine/pose';
import type { EnamelExtras, PinPartGroup } from '../pin-schemas';
import { EnamelExtrasSchema } from '../pin-schemas';
import { PinAssetError } from './asset-loader';
import type { EnamelMaterial } from './enamel';
import { createEnamelMaterial } from './enamel';
import type { ExplodeRig, PartPivot } from './explode-rig';
import { createExplodeRig } from './explode-rig';
import { boxCornersOf, outlinePointsOf } from './outline-points';
import type { SurfaceMaterial } from './surface-material';
import { createSurfaceMaterial, SURFACE_PROGRAM_KEY } from './surface-material';
import { SURFACES } from './surfaces';
import type { UberSharedUniforms } from './uber-chunk';
import { createSharedUniforms, installUberChunk, resetEffects } from './uber-chunk';

export interface EnamelPocket {
  wrapper: Group;
  mesh: Mesh;
  enamel: EnamelMaterial;
  zone: EnamelExtras['zone'];
  home: Vector3;
  size: Vector3;
  host: PartPivot | null;
}

export interface PinRig {
  root: Group;
  shared: UberSharedUniforms;
  clip: Plane;
  surface: SurfaceMaterial;
  pockets: () => readonly EnamelPocket[];
  enamelGroup: Group;
  parts: () => ExplodeRig | null;
  metal: () => Mesh | null;
  reinforcements: () => readonly SurfaceMaterial[];
  reinforcementMeshes: () => readonly Mesh[];
  localBox: Box3;
  outline: () => readonly Vector3[];
  attachHero: (hero: Object3D, reinforcement: Object3D) => void;
  attachParts: (parts: Object3D) => void;
  apply: (pose: StagePose) => void;
  syncMatrices: () => void;
  dispose: () => void;
}

const PARKED_CLIP_DISTANCE = 1e5;
const REINFORCEMENT_NAMES = ['hidden_backbone', 'hidden_pillar'] as const;
const VISIBLE = 0.5;

const HOST_GROUPS: Record<EnamelExtras['zone'], ReadonlySet<PinPartGroup>> = {
  handle: new Set<PinPartGroup>(['pole']),
  bristles: new Set<PinPartGroup>(['masks', 'jester_hat', 'confetti', 'bristles']),
};

const findMesh = (scene: Object3D, name: string, asset: string): Mesh => {
  const node = scene.getObjectByName(name);
  if (!(node instanceof Mesh)) {
    throw new PinAssetError(asset, `missing mesh ${name}`);
  }
  return node;
};

const enamelMeshesOf = (scene: Object3D): Mesh[] => {
  const meshes: Mesh[] = [];
  scene.traverse((node) => {
    if (node instanceof Mesh && EnamelExtrasSchema.safeParse(node.userData).success) {
      meshes.push(node);
    }
  });
  return meshes;
};

const ownedCopyOf = (scene: Object3D): Object3D => {
  const copy = scene.clone(true);
  copy.updateMatrixWorld(true);
  return copy;
};

export const createPinRig = (): PinRig => {
  const root = new Group();
  root.name = 'pin-root';
  const shared = createSharedUniforms();
  const clip = new Plane(new Vector3(0, -1, 0), PARKED_CLIP_DISTANCE);
  const surface = createSurfaceMaterial(shared, clip, SURFACES.goldHero);
  const enamelGroup = new Group();
  enamelGroup.name = 'pin-enamel';
  const heroGroup = new Group();
  heroGroup.name = 'pin-hero';
  const localBox = new Box3(new Vector3(-21.42, -10.56, -2.25), new Vector3(21.42, 10.56, 2.25));
  let outline: readonly Vector3[] = boxCornersOf(localBox);
  let metal: Mesh | null = null;
  let reinforcement: Object3D | null = null;
  let reinforcementMaterials: SurfaceMaterial[] = [];
  let reinforcementMeshes: Mesh[] = [];
  let pockets: EnamelPocket[] = [];
  let parts: ExplodeRig | null = null;
  const ownMaterials = new Set<Material>([surface.material]);
  const rotation = new Euler(0, 0, 0, 'XYZ');
  const spin = new Euler(0, 0, 0, 'XYZ');
  const spinQuaternion = new Quaternion();

  root.add(heroGroup, enamelGroup);

  const atIdentity = (attach: () => void): void => {
    const position = root.position.clone();
    const quaternion = root.quaternion.clone();
    const scale = root.scale.clone();
    root.position.set(0, 0, 0);
    root.quaternion.identity();
    root.scale.setScalar(1);
    enamelGroup.position.set(0, 0, 0);
    root.updateMatrixWorld(true);
    attach();
    root.position.copy(position);
    root.quaternion.copy(quaternion);
    root.scale.copy(scale);
    root.updateMatrixWorld(true);
  };

  const pocketOf = (mesh: Mesh): EnamelPocket => {
    const extras = EnamelExtrasSchema.parse(mesh.userData);
    const wrapper = new Group();
    wrapper.name = `pocket-${extras.fill_order}`;
    const bounds = new Box3().setFromObject(mesh);
    const home = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());
    wrapper.position.copy(home);
    enamelGroup.add(wrapper);
    wrapper.updateMatrixWorld(true);
    wrapper.attach(mesh);
    const enamel = createEnamelMaterial(shared, clip, extras.fill_order);
    mesh.material = enamel.material;
    ownMaterials.add(enamel.material);
    return { wrapper, mesh, enamel, zone: extras.zone, home, size, host: null };
  };

  const followParts = (teasing: boolean): void => {
    for (const pocket of pockets) {
      const { host } = pocket;
      if (teasing && host !== null) {
        pocket.wrapper.position.copy(pocket.home).add(host.pivot.position).sub(host.home);
      } else {
        pocket.wrapper.position.copy(pocket.home);
      }
    }
  };

  return {
    root,
    shared,
    clip,
    surface,
    enamelGroup,
    localBox,
    outline: () => outline,
    pockets: () => pockets,
    parts: () => parts,
    metal: () => metal,
    reinforcements: () => reinforcementMaterials,
    reinforcementMeshes: () => reinforcementMeshes,
    attachHero: (heroAsset, hiddenAsset) =>
      atIdentity(() => {
        const hero = ownedCopyOf(heroAsset);
        const pinMetal = findMesh(hero, 'pin_metal', '06');
        pinMetal.material = surface.material;
        heroGroup.attach(pinMetal);
        metal = pinMetal;
        outline = outlinePointsOf(pinMetal);
        const enamelMeshes = enamelMeshesOf(hero);
        if (enamelMeshes.length !== 18) {
          throw new PinAssetError('06', `expected 18 enamel fields, found ${enamelMeshes.length}`);
        }
        pockets = enamelMeshes
          .map(pocketOf)
          .sort((a, b) => a.enamel.fillOrder - b.enamel.fillOrder);
        const hidden = ownedCopyOf(hiddenAsset);
        const holder = new Group();
        holder.name = 'pin-reinforcement';
        reinforcementMeshes = REINFORCEMENT_NAMES.map((name) => findMesh(hidden, name, '08'));
        reinforcementMaterials = reinforcementMeshes.map((mesh) => {
          const material = createSurfaceMaterial(shared, clip, SURFACES.reinforcement);
          mesh.material = material.material;
          ownMaterials.add(material.material);
          holder.attach(mesh);
          return material;
        });
        holder.visible = false;
        root.add(holder);
        reinforcement = holder;
      }),
    attachParts: (partsAsset) =>
      atIdentity(() => {
        const rig = createExplodeRig(ownedCopyOf(partsAsset), (mesh) => {
          const material = new MeshStandardMaterial({ side: DoubleSide });
          material.clippingPlanes = [clip];
          const pulse = { value: 0 };
          installUberChunk(
            material,
            SURFACE_PROGRAM_KEY,
            { ...surface.uniforms, uPulse: pulse },
            shared,
          );
          mesh.material = material;
          ownMaterials.add(material);
          return pulse;
        });
        rig.group.visible = false;
        root.add(rig.group);
        for (const pocket of pockets) {
          pocket.host = rig.hostOf(pocket.home, HOST_GROUPS[pocket.zone]);
        }
        parts = rig;
      }),
    apply: (pose) => {
      const { pin } = pose;
      root.position.set(pin.position[0], pin.position[1], pin.position[2]);
      rotation.set(pin.rotation[0], pin.rotation[1], pin.rotation[2]);
      root.quaternion.setFromEuler(rotation);
      spin.set(pin.spin[0], pin.spin[1], pin.spin[2]);
      root.quaternion.premultiply(spinQuaternion.setFromEuler(spin));
      root.scale.setScalar(pin.scale);
      surface.setLook(pose.surface, pose.surface, 0);
      resetEffects(surface.uniforms);
      for (const pocket of pockets) {
        resetEffects(pocket.enamel.uniforms);
      }
      for (const material of reinforcementMaterials) {
        resetEffects(material.uniforms);
      }
      clip.normal.set(0, -1, 0);
      clip.constant = PARKED_CLIP_DISTANCE;
      const showParts = parts !== null && pose.models['07'] > VISIBLE;
      if (metal !== null) {
        metal.visible = pose.models['06'] > VISIBLE && !showParts;
      }
      if (parts !== null) {
        parts.group.visible = showParts;
        parts.setTease(showParts ? pose.explode.tease : 0);
      }
      followParts(showParts);
      if (reinforcement !== null) {
        reinforcement.visible = pose.models['08'] > VISIBLE;
      }
      const heroShown = pose.models['06'] > VISIBLE || showParts;
      const filled = Math.round(pose.enamel.fill * pockets.length);
      pockets.forEach((pocket, index) => {
        pocket.wrapper.visible = heroShown && index < filled;
      });
      enamelGroup.position.set(0, 0, pose.enamel.lift);
      enamelGroup.rotation.set(0, 0, 0);
      for (const pocket of pockets) {
        pocket.enamel.material.opacity = pose.enamel.opacity;
        pocket.wrapper.rotation.set(0, 0, 0);
      }
    },
    syncMatrices: () => {
      root.updateMatrixWorld(true);
      shared.uPinInverse.value.copy(root.matrixWorld).invert();
    },
    dispose: () => {
      for (const material of ownMaterials) {
        material.dispose();
      }
      ownMaterials.clear();
      root.clear();
    },
  };
};
