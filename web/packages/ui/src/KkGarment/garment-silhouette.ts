export const KK_GARMENT_SILHOUETTES = [
  'hoodie',
  'tShirt',
  'polo',
  'softshell',
  'jacket',
  'uniformJacket',
  'trousers',
  'beanie',
  'cap',
  'hat',
  'scarf',
] as const;

export type KkGarmentSilhouette = (typeof KK_GARMENT_SILHOUETTES)[number];

export type KkGarmentSide = 'front' | 'back';
