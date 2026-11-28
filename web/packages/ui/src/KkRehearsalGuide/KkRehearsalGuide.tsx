import { KkRehearsalGuidePoints } from './internal/layout/KkRehearsalGuidePoints';
import { KkRehearsalGuideRoot } from './internal/layout/KkRehearsalGuideRoot';
import { KkRehearsalGuideNote } from './internal/ui/KkRehearsalGuideNote';
import { KkRehearsalGuidePoint } from './internal/ui/KkRehearsalGuidePoint';
import { KkRehearsalGuideSketch } from './internal/ui/KkRehearsalGuideSketch';

export const KkRehearsalGuide = Object.assign(KkRehearsalGuideRoot, {
  Sketch: KkRehearsalGuideSketch,
  Points: KkRehearsalGuidePoints,
  Point: KkRehearsalGuidePoint,
  Note: KkRehearsalGuideNote,
});
