import type { KkSelectOption } from '@furria/ui/KkSelectField';
import type {
  PlotFoilMaterial,
  PrintElement,
  PrintPlacement,
  PrintSide,
} from '@/features/clothing/print-schemas';
import { formatEuroCents } from '@/lib/money';
import { CLOSE_LABEL } from './clothing-hub-copy';

export const PRINT_SAVED_NOTICE = 'Gespeichert';
export const FOIL_REMOVED_NOTICE = 'Folie entfernt';
export const FOIL_RESTORED_NOTICE = 'Folie wieder in Gebrauch';
export const TEMPLATE_REMOVED_NOTICE = 'Vorlage entfernt';
export const LOGO_HIDDEN_NOTICE = 'Logo ausgeblendet';
export const LOGO_ADDED_NOTICE = 'Logo hinzugefügt';

export const RATE_TITLE = 'Druckpreis';
export const FOILS_TITLE = 'Folien';
export const TEMPLATES_TITLE = 'Vorlagen';
export const GROUP_LOGOS_TITLE = 'Gruppenlogos';

export const rateLineOf = (cents: number): string => `${formatEuroCents(cents)} je cm Höhe`;
export const RATE_FIELD_LABEL = 'Preis je cm Motivhöhe';
export const RATE_FIELD_HINT = 'Je Druckstelle, auf ganze cm aufgerundet';
export const RATE_INVALID = 'Ein Betrag zwischen 0 € und 100 €.';
export const PRINT_RATE_MAX_CENTS = 10_000;

export const NEW_FOIL = 'Neue Folie';
export const FOIL_PANE_TITLE = 'Folie';
export const FOIL_NAME_LABEL = 'Name';
export const FOIL_COLOUR_LABEL = 'Farbe';
export const FOIL_HEX_LABEL = 'Farbwert';
export const FOIL_HEX_INVALID = 'Ein Farbwert wie #C9A227.';
export const FOIL_NAME_INVALID = 'Name mit 1 bis 40 Zeichen.';
export const FOIL_MATERIAL_LABEL = 'Material';
export const FOIL_IN_STOCK_LABEL = 'Vorrätig';
export const FOIL_IN_STOCK_NOTE = 'Nur vorrätige Folien stehen Mitgliedern zur Wahl.';
export const FOIL_NAME_MAX = 40;
export const FOIL_RETIRE = 'Ausmustern';
export const FOIL_DELETE = 'Löschen';
export const FOIL_DELETE_CONFIRM = {
  eyebrow: 'Folie',
  question: 'Folie löschen?',
  explanation: 'Keine Vorlage nutzt sie. Sie wird endgültig gelöscht.',
  confirmLabel: FOIL_DELETE,
  cancelLabel: 'Behalten',
  closeLabel: CLOSE_LABEL,
};
export const FOIL_RESTORE = 'Wieder verwenden';
export const FOIL_RETIRED = 'Ausgemustert';
export const FOIL_OUT_OF_STOCK = 'Nicht vorrätig';
export const FOIL_IN_STOCK = 'Vorrätig';
export const FOIL_IN_TEMPLATES = 'in Vorlagen';
export const NO_FOILS = 'Noch keine Folie.';
export const FOIL_GONE = 'Diese Folie gibt es nicht mehr.';

export const MATERIAL_LABELS: Record<PlotFoilMaterial, string> = {
  flex: 'Flex',
  flock: 'Flock',
  glitter: 'Glitter',
};

export const FOIL_PRESETS: readonly { name: string; hex: string }[] = [
  { name: 'Weiß', hex: '#FFFFFF' },
  { name: 'Schwarz', hex: '#1E2024' },
  { name: 'Rot', hex: '#E11D2A' },
  { name: 'Gold', hex: '#C9A227' },
  { name: 'Silber', hex: '#B8BCC2' },
  { name: 'Marine', hex: '#1F2A44' },
  { name: 'Blau', hex: '#2F6FD0' },
  { name: 'Grün', hex: '#2E7D4F' },
];

export const NEW_TEMPLATE = 'Neue Vorlage';
export const TEMPLATE_PANE_TITLE = 'Vorlage';
export const TEMPLATE_NAME_LABEL = 'Name';
export const TEMPLATE_NAME_MAX = 60;
export const TEMPLATE_NAME_INVALID = 'Name mit 1 bis 60 Zeichen.';
export const TEMPLATE_ACTIVE_LABEL = 'Im Shop anbieten';
export const TEMPLATE_INACTIVE = 'Aus';
export const SLOTS_TITLE = 'Stellen';
export const SLOT_ADD = 'Stelle hinzufügen';
export const SLOT_PLACEMENT_LABEL = 'Stelle';
export const SLOT_ELEMENT_LABEL = 'Inhalt';
export const SLOT_MAX_CHARS_LABEL = 'Höchstens Zeichen';
export const SLOT_TEXT_HEIGHT_LABEL = 'Schrifthöhe (mm)';
export const TEXT_HEIGHT_STEP_LABELS = {
  less: 'Einen Millimeter kleiner',
  more: 'Einen Millimeter größer',
};
export const SLOT_FONT_LABEL = 'Schrift';
export const SLOT_FOIL_LABEL = 'Folie';
export const SLOT_UP = 'Nach oben';
export const SLOT_DOWN = 'Nach unten';
export const SLOT_REMOVE = 'Stelle entfernen';
export const SLOT_COUNT_MAX = 8;
export const SLOTS_INVALID = 'Jede Stelle nur einmal, jede mit Folie, 1 bis 8 Stellen.';
export const TEXT_CHARS_MAX = 30;
export const NUMBER_CHARS_MAX = 3;
export const TEXT_HEIGHT_MIN_MM = 10;
export const TEXT_HEIGHT_MAX_MM = 300;
export const TEMPLATE_DELETE = 'Vorlage entfernen';
export const TEMPLATE_DELETE_CONFIRM = {
  eyebrow: 'Vorlage',
  question: 'Vorlage entfernen?',
  explanation: 'Sie lässt sich nicht wiederherstellen.',
  confirmLabel: 'Entfernen',
  cancelLabel: 'Behalten',
  closeLabel: CLOSE_LABEL,
};
export const NO_TEMPLATES = 'Noch keine Vorlage.';
export const TEMPLATE_GONE = 'Diese Vorlage gibt es nicht mehr.';
export const FONT_SAMPLE = 'Prinzengarde 11';
export const NUMBER_SAMPLE = '11';
export const CHARS_STEP_LABELS = { less: 'Ein Zeichen weniger', more: 'Ein Zeichen mehr' };

export const slotsLineOf = (count: number): string =>
  count === 1 ? '1 Stelle' : `${count} Stellen`;

export const PLACEMENT_LABELS: Record<PrintPlacement, string> = {
  breastLeft: 'Brust links',
  breastRight: 'Brust rechts',
  frontCenter: 'Vorne Mitte',
  backTop: 'Rücken oben',
  backCenter: 'Rücken Mitte',
  backBottom: 'Rücken unten',
  sleeveLeft: 'Ärmel links',
  sleeveRight: 'Ärmel rechts',
};

export const ELEMENT_LABELS: Record<PrintElement, string> = {
  logo: 'Logo',
  text: 'Text',
  number: 'Nummer',
};

export const SIDE_LABELS: Record<PrintSide, string> = { front: 'Vorne', back: 'Hinten' };
export const SIDES_LABEL = 'Seite';

export const placementOptionOf = (placement: PrintPlacement): KkSelectOption => ({
  value: placement,
  label: PLACEMENT_LABELS[placement],
});

export const foilOptionLabelOf = (name: string, isRetired: boolean, isInStock: boolean): string => {
  if (isRetired) {
    return `${name} · ${FOIL_RETIRED.toLowerCase()}`;
  }

  return isInStock ? name : `${name} · ${FOIL_OUT_OF_STOCK.toLowerCase()}`;
};

export const PRINT_AREAS_ACTION = 'Druckstellen';
export const PRINT_AREAS_TITLE = 'Druckstellen';
export const PRINT_AREAS_STAGE_LABEL = 'Druckstellen auf dem Bild';
export const PRINT_AREAS_ONLY_PERSONALISABLE = 'Nur personalisierbare Artikel haben Druckstellen.';
export const PRINT_AREA_ADD = 'Druckstelle hinzufügen';
export const PRINT_AREA_NAME_LABEL = 'Name';
export const PRINT_AREA_NAME_MAX = 40;
export const PRINT_AREA_WIDTH_LABEL = 'Breite max. (mm)';
export const PRINT_AREA_HEIGHT_LABEL = 'Höhe max. (mm)';
export const PRINT_AREA_REMOVE = 'Druckstelle entfernen';
export const PRINT_AREA_SIZE_MIN_MM = 10;
export const PRINT_AREA_SIZE_MAX_MM = 600;
export const PRINT_AREA_INVALID =
  'Jede Druckstelle braucht einen Namen, eine eigene Stelle und Maße von 10 bis 600 mm.';
export const PRINT_AREAS_NONE = 'Auf dieser Seite noch keine Druckstelle.';
export const PRINT_AREAS_FULL = 'Alle Stellen dieser Seite sind belegt.';
export const MM_STEP_LABELS = { less: '1 mm weniger', more: '1 mm mehr' };
export const printAreaLineOf = (widthMm: number, heightMm: number): string =>
  `${widthMm} × ${heightMm} mm`;

export const LOGOS_TITLE = 'Logos';
export const groupLogosTitleOf = (groupName: string): string => `Logos ${groupName}`;
export const LOGO_NAME_LABEL = 'Name';
export const LOGO_NAME_HINT = 'Leer lassen für den Dateinamen';
export const LOGO_NAME_MAX = 60;
export const LOGO_UPLOAD = 'Logo hochladen';
export const LOGO_UPLOADING = 'Lädt hoch …';
export const LOGO_HIDE = 'Ausblenden';
export const LOGO_HIDE_CONFIRM = {
  eyebrow: 'Logo',
  question: 'Logo ausblenden?',
  explanation: 'Es steht nicht mehr zur Wahl und lässt sich nicht wieder einblenden.',
  confirmLabel: LOGO_HIDE,
  cancelLabel: 'Behalten',
  closeLabel: CLOSE_LABEL,
};
export const LOGO_VECTOR = 'SVG';
export const LOGO_RASTER = 'Druck';
export const NO_LOGOS = 'Noch kein Logo.';
export const LOGO_TOO_LARGE = 'Das SVG ist größer als 256 KB.';
export const LOGO_WRONG_TYPE = 'Nur SVG, PNG, JPEG oder WebP.';
export const LOGO_ACCEPT = '.svg,image/svg+xml,image/png,image/jpeg,image/webp';
export const LOGO_SVG_MAX_BYTES = 256 * 1024;
export const logoCountOf = (count: number): string =>
  count === 0 ? 'kein Logo' : count === 1 ? '1 Logo' : `${count} Logos`;
