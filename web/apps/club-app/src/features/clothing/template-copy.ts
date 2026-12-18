import type { RestoreLoss, RestoreLossReason } from './design-restore';
import type { DesignLayerKind } from './design-schemas';
import type { PrintElement } from './print-schemas';

export const PERSONALISE_LABEL = 'Personalisieren';
export const TEMPLATE_TITLE = 'Personalisieren';
export const TEMPLATE_LABEL = 'Vorlage';
export const NO_TEMPLATES_TITLE = 'Keine Vorlage verfügbar';
export const NO_TEMPLATES_TEXT = 'Für diesen Artikel gibt es gerade keine Vorlage.';
export const GARMENT_LABEL = 'Farbe und Größe';
export const LOGO_LABEL = 'Logo';
export const LOGO_UPLOAD_LABEL = 'Eigenes Logo';
export const LOGO_UPLOADING_LABEL = 'Lädt hoch …';
export const LOGO_PENDING_LABEL = 'wird verarbeitet';
export const LOGO_UNREADABLE_LABEL = 'nicht verfügbar';
export const NO_LOGOS_TEXT = 'Noch kein Logo – lade eins hoch.';
export const FOIL_LABEL = 'Folie';
export const foilHeading = (foilName: string): string => `Folie: ${foilName}`;
export const STAGE_LABEL = 'Vorschau';
export const FILL_SLOTS_CONTEXT = 'Vorlage ausfüllen';
export const NO_GROUP_CONTEXT = 'Nur für Gruppenmitglieder';
export const GROUP_NAME_LABEL = 'Gruppenname';
export const NO_GROUP_TEXT = 'Du bist in keiner Gruppe. Wähle eine andere Vorlage.';
export const PICK_SIZE_CONTEXT = 'Größe wählen';
export const QUOTING_CONTEXT = 'Preis wird berechnet …';
export const QUOTE_FAILED_CONTEXT = 'Preis nicht verfügbar';
export const LOGO_PENDING_CONTEXT = 'Logo wird verarbeitet …';
export const QUOTE_FAILED_TEXT = 'Der Preis ließ sich gerade nicht berechnen.';
export const FONTS_FAILED_TEXT = 'Die Schrift für die Vorschau ließ sich nicht laden.';
export const printContext = (print: string, total: string): string =>
  `inkl. Druck ${print} · ${total}`;
export const charsHint = (used: number, max: number | null): string =>
  max === null ? `${used} Zeichen` : `${used} / ${max} Zeichen`;
export const designLineOf = (
  templateName: string | null,
  texts: readonly string[],
  printPrice: string,
): string => [templateName ?? PERSONALISE_LABEL, ...texts, `Druck +${printPrice}`].join(' · ');
export const REPRICED_NOTICE = 'Der Druckpreis wurde neu berechnet.';
export const REQUOTE_FAILED_NOTICE =
  'Nicht jeder Druckpreis ließ sich neu berechnen. Prüfe die personalisierten Stücke im Warenkorb.';

export const SLOT_ELEMENT_LABELS: Record<PrintElement, string> = {
  logo: 'Logo',
  text: 'Name',
  number: 'Nummer',
};

export const slotHeading = (label: string, areaName: string): string => `${label} · ${areaName}`;
export const logoRemoveLabelOf = (logoName: string): string => `${logoName} entfernen`;
export const LOGO_HIDE_EYEBROW = 'Eigenes Logo';
export const LOGO_HIDE_QUESTION = 'Logo entfernen?';
export const LOGO_HIDE_TEXT = 'Es verschwindet aus deiner Auswahl. Bestellte Stücke behalten es.';
export const LOGO_HIDE_CONFIRM = 'Entfernen';
export const LOGO_HIDE_KEEP = 'Behalten';
export const LOGO_HIDDEN_NOTICE = 'Logo entfernt.';
export const DESIGN_LOAD_FAILED = 'Die Vorschau ließ sich gerade nicht laden.';

const RESTORE_KIND_LABELS: Record<DesignLayerKind, string> = {
  text: 'Text',
  logo: 'Logo',
  shape: 'Form',
};

const RESTORE_OUTCOMES: Record<RestoreLossReason, string> = {
  area: 'entfällt',
  logo: 'entfällt',
  logoUnloaded: 'ließ sich nicht laden',
  foil: 'andere Folie',
  dropped: 'entfällt',
};

const restoreLossLabelOf = (loss: RestoreLoss): string => {
  const named = loss.text === null ? '' : ` „${loss.text}“`;

  return `${RESTORE_KIND_LABELS[loss.kind]}${named} – ${RESTORE_OUTCOMES[loss.reason]}`;
};

export const restoreNoticeOf = (losses: readonly RestoreLoss[]): string =>
  `Nicht wie bestellt übernommen: ${losses.map(restoreLossLabelOf).join(', ')}.`;
