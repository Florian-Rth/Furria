export const SHOP_HELP_COPY = {
  browse: {
    title: 'Auswahl',
    text: 'Oben wählst du, was du sehen willst: alles, Sachen für deine Gruppe oder eine Art Kleidung.',
  },
  loans: {
    title: 'Leihgaben',
    text: 'Leihgaben leiht dir der Verein, du gibst sie später zurück. Sie kosten nichts.',
  },
  cart: {
    title: 'Warenkorb und Mein Konto',
    text: 'Oben rechts kommst du zu deinem Warenkorb und zu deinen Bestellungen.',
  },
} as const;

export const ARTICLE_HELP_COPY = {
  pick: {
    title: 'Farbe und Größe',
    text: 'Wähle Farbe und Größe. Darunter steht, ob das Stück da ist.',
  },
  stock: {
    title: 'Nicht vorrätig',
    text: 'Auch was nicht da ist, kannst du bestellen. Es wird besorgt, das kann etwas dauern.',
  },
  loan: {
    title: 'Leihgaben',
    text: 'Von einer Leihgabe bestellst du ein Stück. „Du hast schon eine“ heißt: Du hast dieses Teil schon geliehen.',
  },
  add: {
    title: 'In den Warenkorb',
    text: 'Unten legst du das Stück in den Warenkorb. Bestellt ist es erst, wenn du dort auf „Bestellen“ tippst.',
  },
  personalise: {
    title: 'Personalisieren',
    text: 'Steht unten „Personalisieren“, kannst du das Stück mit Logo, Name oder Nummer bedrucken lassen.',
  },
} as const;

export const CART_HELP_COPY = {
  lines: {
    title: 'Deine Auswahl',
    text: 'Mit Plus und Minus änderst du die Anzahl, mit „Entfernen“ nimmst du ein Teil heraus. Der Warenkorb bleibt auf diesem Gerät.',
  },
  pay: {
    title: 'Bezahlen',
    text: 'Du zahlst bar, wenn du die Sachen abholst. Leihgaben kosten nichts.',
  },
  order: {
    title: 'Bestellen',
    text: 'Mit „Bestellen“ geht deine Bestellung an den Verein. Ist etwas abholbereit, bekommst du eine Nachricht.',
  },
} as const;

export const ORDERS_HELP_COPY = {
  orders: {
    title: 'Bestellungen',
    text: 'Jede Bestellung zeigt in einem Wort, wie weit sie ist: Bestellt, Teilweise abholbereit, Abholbereit, Teilweise abgeholt, Abgeholt oder Storniert.',
  },
  loans: {
    title: 'Meine Leihgaben',
    text: 'Hier stehen die Stücke, die du gerade vom Verein geliehen hast.',
  },
} as const;

export const ORDER_HELP_COPY = {
  lines: {
    title: 'Deine Stücke',
    text: 'Jedes Stück hat seinen eigenen Stand. „Kann etwas dauern“ heißt: Es muss erst besorgt werden.',
  },
  cancel: {
    title: 'Stornieren',
    text: 'Solange ein Stück noch nicht abholbereit ist, kannst du es stornieren. Personalisierte Stücke nur, bis der Druck begonnen hat.',
  },
  pay: {
    title: 'Bezahlen',
    text: '„Offen“ zahlst du bar, wenn du abholst.',
  },
} as const;

export const TEMPLATE_HELP_COPY = {
  template: {
    title: 'Vorlage',
    text: 'Eine Vorlage legt fest, was wohin kommt. Feste Teile wie der Vereinsname stehen schon da, der Gruppenname kommt aus deiner Gruppe. Du füllst nur die Felder aus: Logo, Name oder Nummer.',
  },
  logo: {
    title: 'Logo',
    text: 'Du wählst ein Logo deiner Gruppe oder lädst ein eigenes hoch. Möglich sind SVG, PNG, JPEG und WebP: Ein SVG wird aus Folie geschnitten, ein Bild wird gedruckt. Eigene Logos entfernst du mit dem Kreuz.',
  },
  foil: {
    title: 'Folie',
    text: 'Die Folie ist die Farbe des Drucks. Du kannst jede Folie wählen, die gerade da ist.',
  },
  price: {
    title: 'Preis',
    text: 'Der Druck kostet nach Höhe. Jeder Text hat seinen festen Platz, lange Namen werden dafür kleiner. Unten siehst du den Preis mit Druck, er gilt so, wie er im Warenkorb steht.',
  },
} as const;
