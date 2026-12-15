import type { KkIconName } from '@furria/ui/KkIcon';
import type { FreeShape } from './free-design';
import type { FreePanel } from './hooks/use-clothing-free-design-page';

export const FREE_DESIGN_TITLE = 'Frei gestalten';
export const FREE_DESIGN_ENTRY_LABEL = 'Frei gestalten';
export const TEMPLATE_ENTRY_LABEL = 'Mit Vorlage';
export const DESIGNER_LABEL = 'Gestalter';
export const CANVAS_LABEL = 'Druckfläche';
export const STATUS_LABEL = 'Gestaltung';
export const DOCK_LABEL = 'Werkzeuge';
export const TRAY_LABEL = 'Seite und Druckstelle';
export const LAYER_BAR_LABEL = 'Ebene bearbeiten';
export const UNDO_LABEL = 'Rückgängig';
export const REDO_LABEL = 'Wiederholen';
export const TEXT_TOOL_LABEL = 'Text';
export const LOGO_TOOL_LABEL = 'Logo';
export const SHAPE_TOOL_LABEL = 'Form';
export const LAYERS_TOOL_LABEL = 'Ebenen';
export const GARMENT_TOOL_LABEL = 'Artikel';
export const EDIT_LAYER_LABEL = 'Bearbeiten';
export const RAISE_LAYER_LABEL = 'Nach vorne';
export const LOWER_LABEL = 'Nach hinten';
export const DELETE_LAYER_LABEL = 'Löschen';
export const DRAWER_CLOSE_LABEL = 'Schließen';
export const TEXT_FIELD_LABEL = 'Text';
export const FONT_LABEL = 'Schrift';
export const SIZE_LABEL = 'Größe';
export const TURN_LABEL = 'Drehung';
export const SMALLER_LABEL = 'Kleiner';
export const BIGGER_LABEL = 'Größer';
export const TURN_LEFT_LABEL = 'Nach links drehen';
export const TURN_RIGHT_LABEL = 'Nach rechts drehen';
export const RASTER_LOGO_NOTE = 'Wird gedruckt, nicht geplottet – ohne Folie.';
export const NO_LAYERS_TEXT =
  'Noch nichts auf dieser Seite. Füge Text, ein Logo oder eine Form hinzu.';
export const AREA_FULL_TEXT = 'Diese Druckstelle ist voll.';
export const NO_FOILS_TEXT = 'Gerade ist keine Folie vorrätig – nur gedruckte Logos sind möglich.';
export const NO_AREAS_TITLE = 'Keine Druckstelle';
export const NO_AREAS_TEXT = 'Dieser Artikel lässt sich gerade nicht frei gestalten.';
export const START_DESIGN_CONTEXT = 'Text, Logo oder Form hinzufügen';
export const EMPTY_TEXT_CONTEXT = 'Ein Text ist leer';
export const LOGO_NEEDS_FOIL_LABEL = 'keine Folie';
export const DEFAULT_TEXT = 'Text';
export const LAYERS_HEADING = 'Ebenen';
export const LAYER_HEADING = 'Ebene';
export const ADD_LOGO_HEADING = 'Logo hinzufügen';
export const ADD_SHAPE_HEADING = 'Form hinzufügen';
export const GARMENT_HEADING = 'Farbe und Größe';

export const SHAPE_LABELS: Record<FreeShape, string> = {
  rectangle: 'Rechteck',
  circle: 'Kreis',
  star: 'Stern',
  heart: 'Herz',
};

const CM_FORMAT = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

export const sizeReadout = (heightMm: number): string =>
  `${CM_FORMAT.format(heightMm / 10)} cm hoch`;
export const turnReadout = (degrees: number): string => `${Math.round(degrees)}°`;
export const areaChipLabel = (areaName: string, maxWidthMm: number, maxHeightMm: number): string =>
  `${areaName} · max. ${Math.round(maxWidthMm / 10)} × ${Math.round(maxHeightMm / 10)} cm`;
export const layerActionLabel = (action: string, name: string): string => `${action}: ${name}`;
export const layerRowLabel = (name: string, areaName: string): string => `${name} · ${areaName}`;

export const SHAPE_ICONS: Record<FreeShape, KkIconName> = {
  rectangle: 'area',
  circle: 'shapeCircle',
  star: 'star',
  heart: 'heart',
};

export const PANEL_LABELS: Record<FreePanel, string> = {
  layer: LAYER_HEADING,
  logo: ADD_LOGO_HEADING,
  shape: ADD_SHAPE_HEADING,
  layers: LAYERS_HEADING,
  garment: GARMENT_HEADING,
};

export const FREE_DESIGN_HELP_COPY = {
  layers: {
    title: 'Text, Logo und Form',
    text: 'Füge unten Text, ein Logo oder eine Form hinzu. Alles landet auf der markierten Druckstelle; tippe eine andere Druckstelle an oder wechsle zwischen Vorne und Hinten.',
  },
  move: {
    title: 'Verschieben, drehen, skalieren',
    text: 'Ziehe ein Element mit dem Finger. Mit zwei Fingern drehst und skalierst du es, am Rahmen geht es auch mit der Maus. Nichts ragt über die Druckstelle hinaus.',
  },
  edit: {
    title: 'Bearbeiten und Ebenen',
    text: 'Bearbeiten ändert Text, Schrift und Folie. Unter Ebenen legst du fest, was vorne liegt, und löschst Elemente. Rückgängig nimmt jeden Schritt zurück.',
  },
  price: {
    title: 'Preis',
    text: 'Der Druck kostet je angefangenem Zentimeter Höhe pro Druckstelle. Der Preis steht unten und wird beim Bestellen festgehalten.',
  },
} as const;
