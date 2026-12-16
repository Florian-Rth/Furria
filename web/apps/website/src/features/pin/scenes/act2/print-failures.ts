import type { Object3D, Plane } from 'three';
import { Group, Vector3 } from 'three';
import { DEG } from '../../engine/easing';
import { meshesOf, ownedCopyOf } from '../../stage/model-props';
import type { SurfaceMaterial } from '../../stage/surface-material';
import { createSurfaceMaterial } from '../../stage/surface-material';
import { SURFACES } from '../../stage/surfaces';
import type { UberSharedUniforms } from '../../stage/uber-chunk';

export interface FailedPrint {
  holder: Group;
  material: SurfaceMaterial;
  from: number;
  until: number;
}

export interface PrintFailures {
  group: Group;
  stuck: FailedPrint;
  splitLeft: FailedPrint;
  splitRight: FailedPrint;
  crooked: FailedPrint;
  all: readonly FailedPrint[];
  dispose: () => void;
}

const STUCK_KEEP_X = -21.5 + 0.4 * 43;

const cutInHolderFrame = (failed: FailedPrint, keep: number): void => {
  const { holder, material } = failed;
  holder.updateMatrix();
  const axis = new Vector3(1, 0, 0).applyQuaternion(holder.quaternion);
  material.uniforms.uCutOn.value = 1;
  material.uniforms.uCutAxis.value.copy(axis);
  material.uniforms.uCutPos.value = axis.dot(holder.position);
  material.uniforms.uCutKeep.value = keep;
  material.uniforms.uCutGlow.value.setRGB(0.5, 0.42, 0.36);
  material.uniforms.uCutGlowWidth.value = 0.35;
};

const failedOf = (
  model: Object3D,
  shared: UberSharedUniforms,
  clip: Plane,
  from: number,
  until: number,
): FailedPrint => {
  const material = createSurfaceMaterial(shared, clip, SURFACES.printedGrey);
  const copy = ownedCopyOf(model);
  for (const mesh of meshesOf(copy)) {
    mesh.material = material.material;
  }
  const holder = new Group();
  holder.add(copy);
  return { holder, material, from, until };
};

export const createPrintFailures = (
  model: Object3D,
  shared: UberSharedUniforms,
  clip: Plane,
): PrintFailures => {
  const group = new Group();
  group.name = 'print-failures';
  const stuck = failedOf(model, shared, clip, 0, 0.045);
  stuck.material.uniforms.uCutOn.value = 1;
  stuck.material.uniforms.uCutAxis.value.set(1, 0, 0);
  stuck.material.uniforms.uCutPos.value = STUCK_KEEP_X;
  stuck.material.uniforms.uCutKeep.value = -1;
  const splitLeft = failedOf(model, shared, clip, 0.045, 0.088);
  splitLeft.holder.position.set(-3.2, -1.2, 0);
  splitLeft.holder.rotation.z = -9 * DEG;
  cutInHolderFrame(splitLeft, -1);
  const splitRight = failedOf(model, shared, clip, 0.045, 0.088);
  splitRight.holder.position.set(3.2, 1.4, 0);
  splitRight.holder.rotation.z = 11 * DEG;
  cutInHolderFrame(splitRight, 1);
  const crooked = failedOf(model, shared, clip, 0.088, 0.128);
  crooked.holder.rotation.set(-16 * DEG, 24 * DEG, 17 * DEG);
  const all = [stuck, splitLeft, splitRight, crooked];
  for (const failed of all) {
    group.add(failed.holder);
  }

  return {
    group,
    stuck,
    splitLeft,
    splitRight,
    crooked,
    all,
    dispose: () => {
      for (const failed of all) {
        failed.material.material.dispose();
      }
    },
  };
};
