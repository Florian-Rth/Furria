import type { Camera, Object3D, Scene, WebGLRenderer } from 'three';

const hiddenOf = (scene: Scene): Object3D[] => {
  const hidden: Object3D[] = [];
  scene.traverse((node) => {
    if (!node.visible) {
      hidden.push(node);
    }
  });
  return hidden;
};

export const warmUpPrograms = async (
  renderer: WebGLRenderer,
  scene: Scene,
  camera: Camera,
): Promise<void> => {
  const hidden = hiddenOf(scene);
  for (const node of hidden) {
    node.visible = true;
  }
  let compiled: Promise<Object3D>;
  try {
    compiled = renderer.compileAsync(scene, camera);
  } finally {
    for (const node of hidden) {
      node.visible = false;
    }
  }
  await compiled;
};
