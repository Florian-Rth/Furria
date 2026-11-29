import { KkLessonLayer } from './internal/layout/KkLessonLayer';
import { KkLessonPicture } from './internal/layout/KkLessonPicture';
import { KkLessonRoot } from './internal/layout/KkLessonRoot';

export type { KkLessonLayerPlace, KkLessonLayerTone } from './internal/layout/KkLessonLayer';

export const KkLesson = Object.assign(KkLessonRoot, {
  Picture: KkLessonPicture,
  Layer: KkLessonLayer,
});
