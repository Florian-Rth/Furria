import type { ActViewer } from '@/features/acts/schemas';
import type { CatalogueAct } from '@/features/running-order/schemas';

export const editableOf = (act: CatalogueAct, viewer: ActViewer): boolean =>
  viewer.canEditStudio && !act.closed;

export const seesSettingsOf = (viewer: ActViewer): boolean =>
  viewer.canEditStudio || viewer.canEditSettings || viewer.canGrantCoEditors;
