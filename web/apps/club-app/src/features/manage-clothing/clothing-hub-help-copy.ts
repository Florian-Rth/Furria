import { PRINT_LOGO_SPOTS } from '@/features/print-logos/print-logo-copy';
import type { ClothingHubTab } from './clothing-hub-copy';

export const CLOTHING_HUB_SPOTS = {
  filters: 'clothing-hub-filters',
  basics: 'clothing-hub-basics',
  photos: 'clothing-hub-photos',
  variants: 'clothing-hub-variants',
  stock: 'clothing-hub-stock',
  loanFilters: 'clothing-hub-loan-filters',
  batchActions: 'clothing-hub-batch-actions',
  batchBasics: 'clothing-hub-batch-basics',
  batchArticles: 'clothing-hub-batch-articles',
  batchStock: 'clothing-hub-batch-stock',
  printRate: 'clothing-hub-print-rate',
  templates: 'clothing-hub-templates',
  foils: 'clothing-hub-foils',
  groupLogos: 'clothing-hub-group-logos',
  foilForm: 'clothing-hub-foil-form',
  templateForm: 'clothing-hub-template-form',
  templateSlots: 'clothing-hub-template-slots',
  logoUpload: PRINT_LOGO_SPOTS.upload,
  printAreas: 'clothing-hub-print-areas',
} as const;

interface HelpHint {
  title: string;
  text: string;
}

export const CLOTHING_HUB_HELP: Record<ClothingHubTab, readonly HelpHint[]> = {
  orders: [
    {
      title: 'Ausgabe',
      text: 'Offene Bestellungen stehen nach Person, die ältesten zuerst. Stücke anhaken und „ausgeben“ tippen.',
    },
    {
      title: 'Bar erhalten',
      text: '„Bar erhalten“ bucht den offenen Betrag. Der Betrag lässt sich ändern. In der Bestellung nimmst du eine Zahlung zurück.',
    },
    {
      title: 'Stornieren',
      text: 'Jedes Stück, das noch nicht ausgegeben ist, lässt sich stornieren. Reservierte Ware wird wieder frei.',
    },
    {
      title: 'Bedrucken',
      text: '„Zu bedrucken“ zeigt Bestellungen mit personalisierten Stücken, die schon da sind. In der Bestellung lädst du die Plotdateien und tippst „Plot begonnen“ und „Bedruckt“. Erst bedruckt ist ein Stück abholbereit.',
    },
    {
      title: 'Ausgeben ohne Bestellung',
      text: 'Oben „Ausgeben“: Person wählen, Stücke aus dem freien Bestand dazulegen, bei Bedarf Bargeld eintragen.',
    },
  ],
  articles: [
    {
      title: 'Artikel',
      text: 'Kaufen-Artikel haben einen Preis, Leihgaben kosten nichts. „Nur Gruppen“ zeigt den Artikel nur deren Mitgliedern.',
    },
    {
      title: 'Varianten',
      text: 'Jede Farbe gibt es in jeder Größe. Tippen auf ein Feld schaltet: aktiv, aus, nicht angeboten. Bestellte Farben und Größen bleiben.',
    },
    {
      title: 'Bestand',
      text: '„Bestand“ zeigt je Variante Lager, reserviert, frei und wartend. Dort buchst du Wareneingang, Zählung und Ausmustern.',
    },
    {
      title: 'Archiv',
      text: 'Archivierte Artikel verschwinden aus dem Shop und stehen unten. „Wiederherstellen“ holt sie zurück.',
    },
  ],
  batches: [
    {
      title: 'Sammelbestellung',
      text: 'Ohne Sammelbestellung läuft alles über das Lager. Solange eine offen ist, sammeln sich Bestellungen der gewählten Artikel hier, auch die, die schon auf Ware warten.',
    },
    {
      title: 'Öffnen',
      text: 'Titel, Bestellschluss und Artikel wählen. Die Lieferangabe sehen Mitglieder beim Artikel. Unter „Zusätzlich fürs Lager“ kommen Stücke dazu, die niemand bestellt hat.',
    },
    {
      title: 'Bestellschluss',
      text: 'Ab dem Bestellschluss nimmt die Sammelbestellung nichts mehr auf. Lagermengen lassen sich bis „Bestellt“ ändern.',
    },
    {
      title: 'Lieferliste',
      text: 'Die Lieferliste zählt je Farbe und Größe, was zu bestellen ist. Teilen, kopieren oder drucken.',
    },
    {
      title: 'Plotdateien',
      text: 'Die Plotdateien der Sammelbestellung kommen als ZIP: je Stück und Druckstelle eine SVG in echter Größe, eine Ebene je Folie.',
    },
    {
      title: 'Bestellt und eingetroffen',
      text: '„Bestellt“ schreibt die Mengen fest – vor dem Bestellschluss schließt es die Sammelbestellung sofort. „Eingetroffen“ bucht die gelieferten Mengen: erst die Bestellungen, der Rest ins Lager. Was fehlt, wartet weiter auf Ware.',
    },
    {
      title: 'Abbrechen',
      text: 'Bis „Bestellt“ lässt sich eine Sammelbestellung abbrechen. Ihre Bestellungen laufen dann wieder über das Lager.',
    },
  ],
  loans: [
    {
      title: 'Leihgaben',
      text: 'Hier stehen alle offenen Leihgaben. Nach Gruppe filtern oder nur die, die zurückgeholt werden sollten.',
    },
    {
      title: 'Zurückholen',
      text: 'Markiert sind Leihgaben von Personen, die nicht mehr aktiv sind oder nicht mehr in der Gruppe des Artikels.',
    },
    {
      title: 'Ende einer Leihgabe',
      text: '„Zurückgenommen“ legt das Stück wieder ins Lager. „Ausgemustert“ beendet die Leihgabe ohne Lagerbuchung.',
    },
    {
      title: 'Leihgabe eintragen',
      text: 'Für Stücke, die schon vor der App verliehen waren. Es wird kein Bestand gebucht.',
    },
  ],
  print: [
    {
      title: 'Druckpreis',
      text: 'Ein Preis je cm Motivhöhe. Je Druckstelle zählt die Höhe des Motivs, auf ganze cm aufgerundet.',
    },
    {
      title: 'Vorlagen',
      text: 'Eine Druckstelle kann mehrere Teile haben. Feste Teile (Text oder Vereinslogo) ändert niemand, der Gruppenname kommt aus der Gruppe des Mitglieds, Felder füllt das Mitglied selbst. Teile ziehst du an ihren Platz und änderst an den Ecken die Größe. Ein Artikel bietet die Vorlage an, wenn er jede benutzte Druckstelle hat.',
    },
    {
      title: 'Folien',
      text: 'Folien sind die Plotfarben. Nur vorrätige Folien stehen Mitgliedern zur Wahl. Folien in Vorlagen werden ausgemustert statt gelöscht und lassen sich wieder verwenden.',
    },
    {
      title: 'Logos',
      text: 'Vereinslogos für feste Teile in Vorlagen, dazu je Gruppe die Logos für den Druck. SVG wird geplottet, Bilder kommen als Druck. Ausgeblendete Logos bleiben in bestehenden Bestellungen.',
    },
    {
      title: 'Druckstellen',
      text: 'Im Artikel unter „Druckstellen“: Rechteck auf dem Bild ziehen, an den Ecken die Größe ändern und die Höchstmaße in mm eintragen. Nur bei personalisierbaren Artikeln.',
    },
  ],
};
