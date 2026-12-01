import type { Keyframe } from '../models/studio-schemas';
import { picturesSwappedOf } from '../rehearsal/picture-swap';
import { documentMotionOf, songAnchoredTracksOf } from './document-tracks';
import type { StudioDocument } from './studio-document';

export const swappedTracksOf = (
  document: StudioDocument,
  stepId: number,
  otherStepId: number,
): ReadonlyMap<number, Keyframe[]> | null => {
  const motion = documentMotionOf(document);
  const isPictured = (id: number): boolean => motion.steps.some((step) => step.stepId === id);
  if (!isPictured(stepId) || !isPictured(otherStepId)) {
    return null;
  }

  return songAnchoredTracksOf(
    document,
    motion,
    picturesSwappedOf(motion.paths, motion.steps, stepId, otherStepId, motion.marks),
  );
};
