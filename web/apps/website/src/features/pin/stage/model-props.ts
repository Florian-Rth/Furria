import type { Object3D } from 'three';
import { Mesh } from 'three';
import { PinAssetError } from './asset-loader';

export const meshNamed = (root: Object3D, name: string, asset: string): Mesh => {
  const node = root.getObjectByName(name);
  if (!(node instanceof Mesh)) {
    throw new PinAssetError(asset, `missing mesh ${name}`);
  }
  return node;
};

export const ghostTwinOf = (mesh: Mesh, material: Mesh['material']): Mesh => {
  const twin = new Mesh(mesh.geometry, material);
  twin.position.copy(mesh.position);
  twin.quaternion.copy(mesh.quaternion);
  twin.scale.copy(mesh.scale);
  return twin;
};
