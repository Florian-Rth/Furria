import { KkGarmentCorner } from './internal/layout/KkGarmentCorner';
import { KkGarmentStage } from './internal/layout/KkGarmentStage';
import { KkGarmentView } from './internal/layout/KkGarmentView';
import { KkGarmentFigure } from './internal/ui/KkGarmentFigure';
import { KkGarmentPhoto } from './internal/ui/KkGarmentPhoto';
import { KkGarmentTag } from './internal/ui/KkGarmentTag';

export const KkGarment = Object.assign(KkGarmentStage, {
  View: KkGarmentView,
  Figure: KkGarmentFigure,
  Photo: KkGarmentPhoto,
  Corner: KkGarmentCorner,
  Tag: KkGarmentTag,
});
