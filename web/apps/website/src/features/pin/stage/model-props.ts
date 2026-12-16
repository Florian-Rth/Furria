import type { Object3D } from 'three';
import { Box3, Group, Mesh, Vector3 } from 'three';
import { PinAssetError } from './asset-loader';

export const ownedCopyOf = (scene: Object3D): Object3D => {
  const copy = scene.clone(true);
  copy.position.set(0, 0, 0);
  copy.quaternion.identity();
  copy.scale.setScalar(1);
  copy.updateMatrixWorld(true);
  return copy;
};

export const meshNamed = (root: Object3D, name: string, asset: string): Mesh => {
  const node = root.getObjectByName(name);
  if (!(node instanceof Mesh)) {
    throw new PinAssetError(asset, `missing mesh ${name}`);
  }
  return node;
};

export const meshesOf = (root: Object3D): Mesh[] => {
  const meshes: Mesh[] = [];
  root.traverse((node) => {
    if (node instanceof Mesh) {
      meshes.push(node);
    }
  });
  return meshes;
};

export interface PropPivot {
  pivot: Group;
  home: Vector3;
  box: Box3;
}

export const pivotAround = (mesh: Mesh, parent: Group): PropPivot => {
  mesh.updateMatrixWorld(true);
  const box = new Box3().setFromObject(mesh);
  const home = box.getCenter(new Vector3());
  const pivot = new Group();
  pivot.name = `pivot-${mesh.name}`;
  pivot.position.copy(home);
  parent.add(pivot);
  parent.updateMatrixWorld(true);
  pivot.attach(mesh);
  return { pivot, home, box };
};

export const ghostTwinOf = (mesh: Mesh, material: Mesh['material']): Mesh => {
  const twin = new Mesh(mesh.geometry, material);
  twin.position.copy(mesh.position);
  twin.quaternion.copy(mesh.quaternion);
  twin.scale.copy(mesh.scale);
  return twin;
};
