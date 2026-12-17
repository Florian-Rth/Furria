import type {
  PlotFoilMaterial,
  PrintPlacement,
  PrintSide,
} from '@/features/clothing/print-schemas';
import { CLOSE_LABEL } from './clothing-hub-copy';

export const PRINT_SAVED_NOTICE = 'Gespeichert';
export const FOIL_REMOVED_NOTICE = 'Folie entfernt';
export const FOIL_RESTORED_NOTICE = 'Folie wieder in Gebrauch';
export const TEMPLATE_REMOVED_NOTICE = 'Vorlage entfernt';

export const RATE_TITLE = 'Druckpreis';
export const FOILS_TITLE = 'Folien';
export const TEMPLATES_TITLE = 'Vorlagen';
export const GROUP_LOGOS_TITLE = 'Gruppenlogos';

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
export const PARTS_TITLE = 'Gestaltung';
export const PLACEMENT_LABEL = 'Druckstelle';
export const PARTS_LABEL = 'Teile';
export const PART_ADD_TITLE = 'Hinzufügen';
export const PART_REMOVE = 'Teil entfernen';
export const PART_CENTRE = 'Mittig';
export const PART_FULL_WIDTH = 'Volle Breite';
export const PART_TEXT_LABEL = 'Text';
export const PART_LOGO_LABEL = 'Vereinslogo';
export const PART_LOGO_UPLOAD = 'Hochladen';
export const PART_MAX_CHARS_LABEL = 'Höchstens Zeichen';
export const PART_FONT_LABEL = 'Schrift';
export const PART_FOIL_LABEL = 'Folie';
export const PARTS_STAGE_LABEL = 'Teile auf der Druckstelle';
export const PART_COUNT_MAX = 12;
export const PARTS_NONE_INVALID = 'Eine Vorlage braucht mindestens ein Teil.';
export const partInvalidOf = (placement: string, part: string): string =>
  `${placement}: „${part}“ ist noch nicht fertig.`;
export const FIXED_TEXT_MAX = 60;
export const TEXT_CHARS_MAX = 30;
export const NUMBER_CHARS_MAX = 3;

export const PART_KIND_LABELS = {
  fixedText: 'Fester Text',
  fixedLogo: 'Festes Logo',
  groupName: 'Gruppenname',
  memberLogo: 'Feld: Logo',
  memberText: 'Feld: Name',
  memberNumber: 'Feld: Nummer',
} as const;

export const PART_SAMPLES = {
  groupName: 'Gruppenname',
  memberLogo: 'Logo',
  memberText: 'Name',
  memberNumber: '11',
} as const;

export const referenceLineOf = (
  widthMm: number,
  heightMm: number,
  articleName: string | null,
): string =>
  articleName === null
    ? `${widthMm} × ${heightMm} mm · noch kein Artikel hat diese Druckstelle`
    : `${widthMm} × ${heightMm} mm · ${articleName}`;

export const partSizeOf = (widthMm: number, heightMm: number): string =>
  `${Math.round(widthMm)} × ${Math.round(heightMm)} mm`;

export const placementPartsLabelOf = (placement: PrintPlacement, count: number): string =>
  count === 0
    ? PLACEMENT_LABELS[placement]
    : `${PLACEMENT_LABELS[placement]} · ${count === 1 ? '1 Teil' : `${count} Teile`}`;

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
export const CHARS_STEP_LABELS = { less: 'Ein Zeichen weniger', more: 'Ein Zeichen mehr' };

export const partsLineOf = (count: number): string => (count === 1 ? '1 Teil' : `${count} Teile`);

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

export const SIDE_LABELS: Record<PrintSide, string> = { front: 'Vorne', back: 'Hinten' };
export const SIDES_LABEL = 'Seite';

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
export const CLUB_OWNER_LABEL = 'Verein';
export const CLUB_LOGOS_TITLE = 'Logos Verein';
export const groupLogosTitleOf = (groupName: string): string => `Logos ${groupName}`;
export const logoCountOf = (count: number): string =>
  count === 0 ? 'kein Logo' : count === 1 ? '1 Logo' : `${count} Logos`;
