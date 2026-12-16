import type { KkScreenOrigin } from '@furria/ui/screen-declaration';
import type { ClothingArticleKind, ClothingSilhouette } from '@/features/clothing/clothing-enums';
import { CLOTHING_HUB_PATH, CLOTHING_HUB_TITLE } from '@/features/session/app-sections';
import { formatEuroCents } from '@/lib/money';
import type { ArrivalOutcome, BatchFormIssue } from './batch-rules';
import type { BatchStage } from './batch-stages';
import {
  ARTICLE_NAME_MAX,
  ARTICLE_PRICE_MAX_CENTS,
  BATCH_DELIVERY_MAX,
  BATCH_TITLE_MAX,
} from './limits';
import type { ClothingBatchStep, ClothingLoanEnding, ClothingStockAction } from './requests';
import type {
  ClothingAudience,
  ClothingBatchSummary,
  ClothingOrderFilter,
  ClothingPerson,
} from './schemas';

export const HUB_PATH = CLOTHING_HUB_PATH;
export const HUB_TITLE = CLOTHING_HUB_TITLE;
export const HUB_ENTRY_LABEL = CLOTHING_HUB_TITLE;
export const HUB_ORIGIN: KkScreenOrigin = { label: 'Klamotten', to: '/clothing' };
export const CLOSE_LABEL = 'Schließen';
export const TABS_LABEL = 'Bereich';

export type ClothingHubTab = 'orders' | 'articles' | 'batches' | 'loans' | 'print';

export const TAB_LABELS: Record<ClothingHubTab, string> = {
  orders: 'Bestellungen',
  articles: 'Artikel',
  batches: 'Sammeln',
  loans: 'Leihgaben',
  print: 'Vorlagen',
};

export const LOAD_FAILED = 'Konnte nicht geladen werden.';
export const NOT_FOUND = 'Gibt es nicht mehr.';
export const RETRY_LABEL = 'Erneut versuchen';
export const MORE_LABEL = 'Mehr laden';
export const UNKNOWN_PERSON = 'Gelöschte Person';

export const fullNameOf = (person: ClothingPerson | null): string =>
  person === null ? UNKNOWN_PERSON : `${person.firstName} ${person.lastName}`;

export const euroOf = (cents: number): string => formatEuroCents(cents);

const DAY_FORMAT = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Europe/Berlin',
});
const SHORT_DAY_FORMAT = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'Europe/Berlin',
});
const MOMENT_FORMAT = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Europe/Berlin',
});

export const shortDayOf = (instant: string): string => SHORT_DAY_FORMAT.format(new Date(instant));
export const momentOf = (instant: string): string => MOMENT_FORMAT.format(new Date(instant));
export const sinceDayOf = (sinceOn: string): string =>
  DAY_FORMAT.format(new Date(`${sinceOn}T12:00:00Z`));

export const variantLineOf = (colourName: string, size: string): string =>
  `${colourName} · ${size}`;

export const ORDER_FILTER_LABEL = 'Bestellungen zeigen';
export const ORDER_FILTER_LABELS: Record<ClothingOrderFilter, string> = {
  open: 'Offen',
  waiting: 'Wartet',
  ready: 'Abholbereit',
  toPrint: 'Zu bedrucken',
  handedOut: 'Ausgegeben',
  cancelled: 'Storniert',
};
export const NO_ORDERS: Record<ClothingOrderFilter, string> = {
  open: 'Keine offenen Bestellungen.',
  waiting: 'Nichts wartet auf Ware.',
  ready: 'Nichts liegt zur Abholung bereit.',
  toPrint: 'Nichts zu bedrucken.',
  handedOut: 'Noch nichts ausgegeben.',
  cancelled: 'Nichts storniert.',
};

export const HAND_OUT_ACTION = 'Ausgeben';
export const orderHeadingOf = (clothingOrderId: number): string => `#${clothingOrderId}`;
export const placedLineOf = (
  placedAt: string,
  person: ClothingPerson | null,
  placedBy: ClothingPerson | null,
): string =>
  placedBy === null || placedBy.personId === person?.personId
    ? `Bestellt ${shortDayOf(placedAt)}`
    : `Ausgabe ${placedBy.firstName} · ${shortDayOf(placedAt)}`;
export const readyCountOf = (count: number): string =>
  count === 1 ? '1 abholbereit' : `${count} abholbereit`;
export const piecesOf = (count: number): string => (count === 1 ? '1 Stück' : `${count} Stück`);
export const owedOf = (cents: number): string => `offen ${euroOf(cents)}`;
export const handOutTickedOf = (count: number): string =>
  count === 0 ? HAND_OUT_ACTION : `${count} ausgeben`;
export const tickLabelOf = (articleName: string, colourName: string, size: string): string =>
  `Zum Ausgeben wählen: ${articleName} ${variantLineOf(colourName, size)}`;

export type LineWord = 'ready' | 'reserved' | 'waiting' | 'inBatch' | 'handedOut' | 'cancelled';

export const LINE_WORDS: Record<LineWord, string> = {
  ready: 'Abholbereit',
  reserved: 'Reserviert',
  waiting: 'Wartet',
  inBatch: 'Sammelbestellung',
  handedOut: 'Ausgegeben',
  cancelled: 'Storniert',
};
export const LOAN_PRICE = 'Leihgabe';

export const CASH_ACTION = 'Bar erhalten';
export const CASH_FIELD_LABEL = 'Betrag';
export const CASH_BOOK = 'Buchen';
export const CASH_CANCEL = 'Abbrechen';
export const CASH_INVALID = 'Betrag zwischen 0,01 € und dem offenen Betrag.';
export const PAID_LABEL = 'Bezahlt';
export const OWED_LABEL = 'Offen';
export const OVERPAID_LABEL = 'Zu viel bezahlt';
export const TOTAL_LABEL = 'Summe';
export const PAYMENTS_TITLE = 'Zahlungen';
export const paymentLineOf = (bookedAt: string, by: ClothingPerson | null): string =>
  by === null ? momentOf(bookedAt) : `${momentOf(bookedAt)} · ${by.firstName}`;
export const UNDONE_WORD = 'zurückgenommen';
export const UNDO_LABEL = 'Rückgängig';
export const UNDO_CONFIRM = {
  eyebrow: 'Zahlung',
  question: 'Zahlung zurücknehmen?',
  explanation: 'Der Betrag gilt danach wieder als offen.',
  confirmLabel: 'Zurücknehmen',
  cancelLabel: 'Behalten',
  closeLabel: CLOSE_LABEL,
};
export const CANCEL_LINE_LABEL = 'Stornieren';
export const CANCEL_CONFIRM = {
  eyebrow: 'Bestellung',
  question: 'Stück stornieren?',
  explanation: 'Das Stück wird aus der Bestellung genommen, reservierte Ware wird wieder frei.',
  confirmLabel: 'Stornieren',
  cancelLabel: 'Behalten',
  closeLabel: CLOSE_LABEL,
};

export const ORDER_PANE_TITLE = 'Bestellung';
export const OPEN_ORDER_LABEL = 'Bestellung öffnen';
export const STATUS_WORDS = {
  ordered: 'Bestellt',
  ready: 'Abholbereit',
  partlyReady: 'Teilweise abholbereit',
  partlyPickedUp: 'Teilweise abgeholt',
  pickedUp: 'Abgeholt',
  cancelled: 'Storniert',
} as const;

export const HAND_OUT_TITLE = 'Ausgeben';
export const HAND_OUT_CASH_INVALID = 'Betrag zwischen 0 € und der Summe.';
export const articleOptionLabelOf = (name: string, archived: boolean): string =>
  archived ? `${name} · archiviert` : name;
export const variantChipLabelOf = (colourName: string, size: string, active: boolean): string =>
  active ? variantLineOf(colourName, size) : `${variantLineOf(colourName, size)} · ${INACTIVE_TAG}`;
export const PERSON_LABEL = 'Person';
export const PIECES_TITLE = 'Stücke';
export const ARTICLE_PICK_LABEL = 'Artikel';
export const VARIANT_PICK_LABEL = 'Farbe und Größe';
export const REMOVE_PIECE_LABEL = 'Entfernen';
export const NO_PIECES = 'Noch keine Stücke.';
export const freeOf = (free: number): string => (free > 0 ? `${free} frei` : 'nichts frei');
export const CASH_TAKEN_LABEL = 'Bar erhalten';
export const handOutSubmitOf = (count: number): string => {
  if (count === 0) {
    return HAND_OUT_ACTION;
  }

  return count === 1 ? '1 Stück ausgeben' : `${count} Stück ausgeben`;
};

export const ARTICLES_NEW = 'Neuer Artikel';
export const ARCHIVED_TITLE = 'Archiviert';
export const NO_ARTICLES = 'Noch keine Artikel.';
export const AUDIENCE_GONE = 'Gruppen archiviert';
export const KIND_LABELS: Record<ClothingArticleKind, string> = {
  sale: 'Kaufen',
  loan: 'Leihgabe',
};
export const AUDIENCE_LABELS: Record<ClothingAudience, string> = {
  allMembers: 'Alle Mitglieder',
  groups: 'Nur Gruppen',
};
const variantsWord = (count: number): string => (count === 1 ? 'Variante' : 'Varianten');
export const variantsCountOf = (active: number, total: number): string =>
  active === total
    ? `${total} ${variantsWord(total)}`
    : `${active} von ${total} ${variantsWord(total)} aktiv`;
export const RESTORE_LABEL = 'Wiederherstellen';
export const STOCK_LABEL = 'Bestand';
export const ARCHIVE_LABEL = 'Archivieren';
export const ARCHIVE_CONFIRM = {
  eyebrow: 'Artikel',
  question: 'Artikel archivieren?',
  explanation: 'Er verschwindet aus dem Shop. Bestand und Bestellungen bleiben erhalten.',
  confirmLabel: 'Archivieren',
  cancelLabel: 'Behalten',
  closeLabel: CLOSE_LABEL,
};
export const ARCHIVED_FACT = 'Archiviert – nur lesbar';

export const ARTICLE_PANE_TITLE = 'Artikel';
export const NEW_ARTICLE_TITLE = 'Neuer Artikel';
export const BASICS_TITLE = 'Grunddaten';
export const NAME_LABEL = 'Name';
export const KIND_LABEL = 'Art';
export const CATEGORY_LABEL = 'Kategorie';
export const SILHOUETTE_LABEL = 'Form';
export const PRICE_LABEL = 'Preis';
export const PRICE_INVALID = `Preis zwischen 0 € und ${euroOf(ARTICLE_PRICE_MAX_CENTS)}.`;
export const NAME_INVALID = `Name mit 1 bis ${ARTICLE_NAME_MAX} Zeichen.`;
export const GROUPS_INVALID = 'Mindestens eine Gruppe wählen.';
export const PERSONALISABLE_LABEL = 'Personalisierbar';
export const LOAN_NOT_PERSONALISABLE = 'Leihgaben werden nicht personalisiert.';
export const AUDIENCE_LABEL = 'Sichtbar für';
export const GROUPS_LABEL = 'Gruppen';
export const SAVE_LABEL = 'Speichern';
export const CREATE_LABEL = 'Anlegen';
export const KIND_LOCKED = 'Die Art steht fest, sobald es Bestellungen gibt.';

export const SILHOUETTE_LABELS: Record<ClothingSilhouette, string> = {
  hoodie: 'Hoodie',
  tShirt: 'T-Shirt',
  polo: 'Polo',
  softshell: 'Softshell',
  jacket: 'Jacke',
  uniformJacket: 'Uniformjacke',
  trousers: 'Hose',
  beanie: 'Mütze',
  cap: 'Cap',
  hat: 'Hut',
  scarf: 'Schal',
};

export const PHOTOS_TITLE = 'Fotos';

export const VARIANTS_TITLE = 'Varianten';
export const COLOURS_LABEL = 'Farben';
export const SIZES_LABEL = 'Größen';
export const NEW_COLOUR_LABEL = 'Neue Farbe';
export const COLOUR_NAME_LABEL = 'Farbname';
export const NEW_SIZE_LABEL = 'Neue Größe';
export const ADD_LABEL = 'Hinzufügen';
export const SURCHARGE_LABEL = 'Aufpreis';
export const removeColourLabelOf = (name: string): string => `${name} entfernen`;
export const removeSizeLabelOf = (size: string): string => `${size} entfernen`;
export const CELL_STATE_LABELS = {
  absent: 'nicht angeboten',
  active: 'aktiv',
  inactive: 'abgeschaltet',
} as const;
export const cellLabelOf = (colour: string, size: string, state: string): string =>
  `${colour} ${size}: ${state}`;
export const SAVE_VARIANTS_LABEL = 'Varianten speichern';
export const NO_VARIANTS = 'Farbe und Größe hinzufügen.';

export const NEUTRAL_COLOUR_HEX = '#9AA0A8';
export const COLOUR_PRESETS: readonly { name: string; hex: string }[] = [
  { name: 'Schwarz', hex: '#1E2024' },
  { name: 'Weiß', hex: '#FFFFFF' },
  { name: 'Rot', hex: '#E11D2A' },
  { name: 'Grau', hex: NEUTRAL_COLOUR_HEX },
  { name: 'Marine', hex: '#1F2A44' },
  { name: 'Gold', hex: '#C9A227' },
  { name: 'Grün', hex: '#2E7D4F' },
  { name: 'Blau', hex: '#2F6FD0' },
];

export const STOCK_PANE_TITLE = 'Bestand';
export const STOCK_COLUMNS = {
  onHand: 'Lager',
  reserved: 'reserv.',
  free: 'frei',
  waiting: 'wartet',
  inBatch: 'davon Sammelbestellung',
} as const;
export const STOCK_ACTION_LABEL = 'Buchung';
export const STOCK_ACTION_LABELS: Record<ClothingStockAction, string> = {
  receipt: 'Wareneingang',
  count: 'Bestand zählen',
  writeOff: 'Ausmustern',
};
export const STOCK_FIELD_LABELS: Record<ClothingStockAction, string> = {
  receipt: 'Angekommen',
  count: 'Gezählt',
  writeOff: 'Ausgemustert',
};
export const STEP_LABELS = { less: 'Weniger', more: 'Mehr' };
export const variantStepLabelsOf = (name: string): { less: string; more: string } => ({
  less: `${STEP_LABELS.less}: ${name}`,
  more: `${STEP_LABELS.more}: ${name}`,
});
export const STOCK_NOTICES: Record<ClothingStockAction, string> = {
  receipt: 'Wareneingang gebucht',
  count: 'Bestand gezählt',
  writeOff: 'Ausgemustert',
};
export const countDiffOf = (counted: number, onHand: number): string => {
  const diff = counted - onHand;
  if (diff === 0) {
    return 'stimmt mit dem Lager überein';
  }

  return diff > 0 ? `+${diff} gegenüber Lager` : `${diff} gegenüber Lager`;
};
export const NO_STOCK_VARIANTS = 'Dieser Artikel hat noch keine Varianten.';
export const INACTIVE_TAG = 'aus';

export const LOANS_GROUP_LABEL = 'Gruppe';
export const ALL_GROUPS = 'Alle Gruppen';
export const ALL_LOANS = 'Alle';
export const LOAN_FLAG_LABEL = 'Leihgaben zeigen';
export const TAKE_BACK_FILTER = 'Zurückholen';
export const TAKE_BACK_TAG = 'zurückholen';
export const NOT_ACTIVE_TAG = 'nicht aktiv';
export const RECORD_LOAN = 'Leihgabe eintragen';
export const NO_LOANS = 'Keine offenen Leihgaben.';
export const sinceOf = (sinceOn: string): string => `seit ${sinceDayOf(sinceOn)}`;
export const RETURN_LABEL = 'Zurückgenommen';
export const RETIRE_LABEL = 'Ausgemustert';
export const LOAN_END_CONFIRMS: Record<
  ClothingLoanEnding,
  {
    eyebrow: string;
    question: string;
    explanation: string;
    confirmLabel: string;
    cancelLabel: string;
    closeLabel: string;
  }
> = {
  return: {
    eyebrow: 'Leihgabe',
    question: 'Zurückgenommen?',
    explanation: 'Das Stück geht zurück ins Lager.',
    confirmLabel: 'Zurückgenommen',
    cancelLabel: 'Abbrechen',
    closeLabel: CLOSE_LABEL,
  },
  retire: {
    eyebrow: 'Leihgabe',
    question: 'Ausmustern?',
    explanation: 'Die Leihgabe endet, das Stück kommt nicht zurück ins Lager.',
    confirmLabel: 'Ausmustern',
    cancelLabel: 'Abbrechen',
    closeLabel: CLOSE_LABEL,
  },
};
export const LOAN_PANE_TITLE = 'Leihgabe eintragen';
export const LOAN_ARTICLE_LABEL = 'Leihgabe';
export const SINCE_LABEL = 'Seit';
export const RECORD_LABEL = 'Eintragen';
export const NO_LOAN_ARTICLES = 'Es gibt noch keine Leihgaben-Artikel.';

export const HANDED_OUT_NOTICE = 'Ausgegeben';
export const paymentNoticeOf = (cents: number): string => `${euroOf(cents)} gebucht`;
export const PAYMENT_UNDONE_NOTICE = 'Zahlung zurückgenommen';
export const CANCELLED_NOTICE = 'Storniert';
export const SAVED_NOTICE = 'Gespeichert';
export const VARIANTS_SAVED_NOTICE = 'Varianten gespeichert';
export const ARCHIVED_NOTICE = 'Archiviert';
export const RESTORED_NOTICE = 'Wiederhergestellt';
export const LOAN_RECORDED_NOTICE = 'Leihgabe eingetragen';
export const LOAN_ENDED_NOTICES: Record<ClothingLoanEnding, string> = {
  return: 'Zurückgenommen',
  retire: 'Ausgemustert',
};

export const BATCH_TAB_ACTION = 'Sammelbestellung öffnen';
export const BATCH_OPEN_TITLE = 'Laufend';
export const BATCH_HISTORY_TITLE = 'Verlauf';
export const NO_OPEN_BATCH = 'Keine Sammelbestellung offen.';
export const NO_BATCH_HISTORY = 'Noch keine früheren Sammelbestellungen.';

export const BATCH_STAGE_WORDS: Record<BatchStage, string> = {
  collecting: 'Sammelt',
  closed: 'Bestellschluss erreicht',
  ordered: 'Bestellt',
  arrived: 'Eingetroffen',
  cancelled: 'Abgebrochen',
};

export const articlesCountOf = (count: number): string =>
  count === 1 ? '1 Artikel' : `${count} Artikel`;
export const deadlineLineOf = (orderDeadline: string): string =>
  `Bestellschluss ${momentOf(orderDeadline)}`;

const batchDayOf = (batch: ClothingBatchSummary): string => {
  switch (batch.state) {
    case 'open':
      return deadlineLineOf(batch.orderDeadline);
    case 'ordered':
      return `Bestellt ${shortDayOf(batch.orderedAt ?? batch.orderDeadline)}`;
    case 'arrived':
      return `Eingetroffen ${shortDayOf(batch.arrivedAt ?? batch.orderDeadline)}`;
    case 'cancelled':
      return `Abgebrochen ${shortDayOf(batch.cancelledAt ?? batch.openedAt)}`;
  }
};

export const batchMetaOf = (batch: ClothingBatchSummary): string =>
  [batchDayOf(batch), articlesCountOf(batch.articleCount), piecesOf(batch.lineCount)].join(' · ');

export const BATCH_STEPS_LABEL = 'Ablauf';
export const BATCH_STEP_LABELS = {
  open: 'Offen',
  ordered: 'Bestellt',
  arrived: 'Eingetroffen',
} as const;
export const BATCH_PANE_TITLE = 'Sammelbestellung';
export const NEW_BATCH_TITLE = 'Sammelbestellung öffnen';
export const EDIT_BATCH_TITLE = 'Sammelbestellung bearbeiten';
export const BATCH_FACTS_LABEL = 'Eckdaten';
export const DEADLINE_LABEL = 'Bestellschluss';
export const DEADLINE_FACT_LABEL = 'Schluss';
export const STOCK_FACT_LABEL = 'Fürs Lager';
export const DELIVERY_FACT_LABEL = 'Lieferung';
export const PIECES_FACT_LABEL = 'Stück';
export const NO_DELIVERY = '–';
export const deliveryFactOf = (text: string | null): string =>
  text === null ? NO_DELIVERY : `ca. ${text}`;

export const BATCH_ALREADY_OPEN =
  'Es ist schon eine Sammelbestellung offen. Erst wenn sie bestellt oder abgebrochen ist, lässt sich eine neue öffnen.';
export const TO_OPEN_BATCH_LABEL = 'Zur offenen Sammelbestellung';
export const BATCH_TITLE_LABEL = 'Titel';
export const BATCH_TITLE_PLACEHOLDER = 'z. B. Hoodies Winter';
export const DELIVERY_LABEL = 'Lieferung ca.';
export const DELIVERY_PLACEHOLDER = 'z. B. Mitte Februar';
export const DELIVERY_HINT = 'Steht im Shop beim Artikel, z. B. „Lieferung ca. Mitte Februar“.';
export const BATCH_ARTICLES_TITLE = 'Artikel';
export const BATCH_STOCK_TITLE = 'Zusätzlich fürs Lager';
export const NO_BATCH_ARTICLES = 'Es gibt noch keine Artikel.';
export const NO_STOCK_PICK = 'Erst Artikel wählen.';
export const BATCH_LOCKED_NOTE =
  'Der Bestellschluss ist erreicht. Bestellschluss und Artikel stehen fest, Lagermengen lassen sich bis „Bestellt“ ändern.';
export const BATCH_ISSUES: Record<BatchFormIssue, string> = {
  titleMissing: 'Titel eingeben.',
  titleTooLong: `Titel mit höchstens ${BATCH_TITLE_MAX} Zeichen.`,
  deliveryTooLong: `Lieferangabe mit höchstens ${BATCH_DELIVERY_MAX} Zeichen.`,
  noArticles: 'Mindestens einen Artikel wählen.',
  tooManyArticles: 'Zu viele Artikel gewählt.',
  deadlineMissing: 'Tag und Uhrzeit für den Bestellschluss wählen.',
  deadlinePast: 'Der Bestellschluss muss in der Zukunft liegen.',
};
export const OPEN_BATCH_LABEL = 'Öffnen';
export const BATCH_NOT_ORDERED = 'Diese Sammelbestellung ist nicht als bestellt markiert.';
export const BATCH_NOT_OPEN = 'Diese Sammelbestellung ist nicht mehr offen.';
export const DEADLINE_QUICK_TIMES = ['12:00', '18:00', '20:00', '23:59'] as const;

export const BATCH_ACTIONS_TITLE = 'Aktionen';
export const EDIT_BATCH_LABEL = 'Bearbeiten';
export const SUPPLIER_LIST_LABEL = 'Lieferliste';
export const ORDERED_LABEL = 'Bestellt';
export const ARRIVED_LABEL = 'Eingetroffen';
export const CANCEL_BATCH_LABEL = 'Abbrechen';
export const ORDERED_CONFIRMS = {
  collecting: {
    eyebrow: 'Sammelbestellung',
    question: 'Jetzt als bestellt markieren?',
    explanation:
      'Der Bestellschluss ist noch nicht erreicht. Die Sammelbestellung schließt damit sofort, weitere Bestellungen laufen wieder über das Lager.',
    confirmLabel: 'Bestellt',
    cancelLabel: 'Noch nicht',
    closeLabel: CLOSE_LABEL,
  },
  closed: {
    eyebrow: 'Sammelbestellung',
    question: 'Beim Lieferanten bestellt?',
    explanation: 'Die Mengen der Lieferliste werden festgeschrieben.',
    confirmLabel: 'Bestellt',
    cancelLabel: 'Noch nicht',
    closeLabel: CLOSE_LABEL,
  },
} as const;
export const CANCEL_BATCH_CONFIRM = {
  eyebrow: 'Sammelbestellung',
  question: 'Sammelbestellung abbrechen?',
  explanation:
    'Die gesammelten Bestellungen bleiben bestehen und laufen wieder über das Lager. Ohne Bestand warten sie auf Ware.',
  confirmLabel: 'Abbrechen',
  cancelLabel: 'Behalten',
  closeLabel: CLOSE_LABEL,
};
export const CANCELLED_BATCH_NOTE = 'Abgebrochen. Die Bestellungen laufen über das Lager.';

export const batchCountsOf = (lineCount: number, stockQuantity: number): string => {
  if (stockQuantity === 0) {
    return `${lineCount} bestellt`;
  }
  if (lineCount === 0) {
    return `${stockQuantity} fürs Lager`;
  }

  return `${lineCount} bestellt · ${stockQuantity} fürs Lager`;
};
export const receivedOfLine = (received: number, total: number): string =>
  `${received} von ${total} geliefert`;
export const NO_BATCH_VARIANTS = 'Noch nichts bestellt.';

export const ARRIVAL_TITLE = 'Eingetroffen';
export const ARRIVAL_SUBMIT = 'Wareneingang buchen';
export const ARRIVAL_CONFIRM = {
  eyebrow: 'Sammelbestellung',
  question: 'Wareneingang buchen?',
  explanation:
    'Die Bestellungen werden abholbereit und die Mitglieder benachrichtigt. Das lässt sich nicht zurücknehmen.',
  confirmLabel: 'Buchen',
  cancelLabel: 'Noch nicht',
  closeLabel: CLOSE_LABEL,
};
export const ARRIVAL_FACT_LABELS = {
  served: 'Abholbereit',
  unserved: 'Warten weiter',
  toShelf: 'Ins Lager',
} as const;
export const NO_ARRIVAL_VARIANTS = 'In dieser Sammelbestellung ist nichts bestellt.';
export const orderedOfLine = (total: number): string => `${total} bestellt`;
export const arrivalNoteOf = (outcome: ArrivalOutcome): string | null => {
  if (outcome.unserved > 0) {
    return outcome.unserved === 1
      ? '1 Bestellung wartet weiter'
      : `${outcome.unserved} Bestellungen warten weiter`;
  }
  if (outcome.toShelf > 0) {
    return `${outcome.toShelf} ins Lager`;
  }

  return null;
};

export const SUPPLIER_PANE_TITLE = 'Lieferliste';
export const SHARE_LABEL = 'Teilen';
export const COPY_LABEL = 'Kopieren';
export const PRINT_LABEL = 'Drucken';
export const COPIED_NOTICE = 'Lieferliste kopiert';
export const COPY_FAILED_NOTICE = 'Konnte nicht kopiert werden';
export const SUPPLIER_TOTAL_LABEL = 'Gesamt';
export const NO_SUPPLIER_ROWS = 'Noch nichts zu bestellen.';
export const supplierCountOf = (count: number): string => `${count}×`;

export const BATCH_OPENED_NOTICE = 'Sammelbestellung geöffnet';
export const BATCH_STEP_NOTICES: Record<ClothingBatchStep, string> = {
  ordered: 'Als bestellt markiert',
  cancel: 'Sammelbestellung abgebrochen',
};
export const BATCH_ARRIVED_NOTICE = 'Wareneingang gebucht';
