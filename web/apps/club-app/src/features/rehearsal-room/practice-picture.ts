import type { HeroKind } from '@furria/studio/practice-controls';
import type { KkRehearsalPracticeLayerPlace } from '@furria/ui/KkRehearsalPractice';

export interface PracticePicturePlan {
  video: KkRehearsalPracticeLayerPlace;
  stage: KkRehearsalPracticeLayerPlace;
  swappable: boolean;
}

export const practicePictureOf = (hero: HeroKind, swapped: boolean): PracticePicturePlan => {
  if (hero === 'stage') {
    return { video: 'off', stage: 'main', swappable: false };
  }

  return swapped
    ? { video: 'inset', stage: 'main', swappable: true }
    : { video: 'main', stage: 'inset', swappable: true };
};

export type MiniPicture = 'video' | 'stage' | null;

export interface SplitPicture {
  video: boolean;
  stage: boolean;
  mini: MiniPicture;
}

const WHOLE_PICTURE: SplitPicture = { video: true, stage: true, mini: null };

const miniOf = (plan: PracticePicturePlan): MiniPicture => {
  if (plan.video === 'inset') {
    return 'video';
  }

  return plan.stage === 'inset' ? 'stage' : null;
};

export const splitPictureOf = (plan: PracticePicturePlan, wide: boolean): SplitPicture =>
  wide
    ? { video: plan.video === 'main', stage: plan.stage === 'main', mini: miniOf(plan) }
    : WHOLE_PICTURE;
