import type { PinSectionId } from './pin-sections';

export type PinWindow = readonly [number, number];

export type PinHeadlineVariant = 'poster' | 'display';

export interface PinCompareColumn {
  figure: string;
  label: string;
}

export type PinCopyLine =
  | { kind: 'eyebrow'; text: string; window: PinWindow; cue?: number }
  | {
      kind: 'headline';
      text: string;
      variant: PinHeadlineVariant;
      window: PinWindow;
      cue?: number;
      level?: 'h1';
    }
  | { kind: 'line'; text: string; window: PinWindow; cue?: number }
  | { kind: 'caption'; text: string; window: PinWindow }
  | { kind: 'staccato'; text: string; window: PinWindow }
  | { kind: 'figure'; figure: string; caption: string; window: PinWindow }
  | { kind: 'monument'; figure: string; window: PinWindow }
  | {
      kind: 'counter';
      id: PinCounterId;
      prefix: string;
      from: number;
      to: number;
      suffix: string;
      window: PinWindow;
      monument?: boolean;
    }
  | { kind: 'compare'; columns: readonly PinCompareColumn[]; window: PinWindow }
  | {
      kind: 'clock';
      id: PinClockId;
      fromSeconds: number;
      toSeconds: number;
      scrub: PinWindow;
      size: PinClockSize;
      suffix?: string;
      window: PinWindow;
    };

export type PinCounterId = 'rebuild-parts' | 'colour-fields' | 'explode-parts';

export type PinClockId = 'bath-clock' | 'saga-clock';

export type PinClockSize = 'full' | 'compact';

export interface PinBeat {
  lines: readonly PinCopyLine[];
  fade?: number;
  unshaded?: true;
}

const OPENING_WINDOW: PinWindow = [0, 0.85];

export const PIN_OPENING_FADE = 0.25;

export const PIN_COPY: Record<PinSectionId, readonly PinBeat[]> = {
  opening: [
    {
      fade: PIN_OPENING_FADE,
      lines: [
        { kind: 'eyebrow', text: 'FCC · Session 2026/27', window: OPENING_WINDOW, cue: 1.4 },
        {
          kind: 'headline',
          text: 'Der Besen.',
          variant: 'poster',
          window: OPENING_WINDOW,
          cue: 2,
          level: 'h1',
        },
        {
          kind: 'line',
          text: '4,3 Zentimeter. 24 Karat. Fast ein Jahr.',
          window: OPENING_WINDOW,
          cue: 2.6,
        },
      ],
    },
  ],
  flight: [
    {
      lines: [
        { kind: 'headline', text: 'Aus der Nähe.', variant: 'display', window: [0.08, 0.45] },
      ],
    },
    {
      lines: [
        {
          kind: 'headline',
          text: 'Jeder Millimeter gestaltet.',
          variant: 'display',
          window: [0.55, 0.98],
        },
        { kind: 'line', text: '17 Quadratzentimeter Oberfläche.', window: [0.6, 0.98] },
      ],
    },
  ],
  picture: [
    {
      lines: [
        { kind: 'eyebrow', text: 'Die Herkunft', window: [0, 0.16] },
        {
          kind: 'headline',
          text: 'Früher ein Dorf der Besenbinder.',
          variant: 'display',
          window: [0, 0.16],
        },
        { kind: 'line', text: 'Darum ein Besen.', window: [0.03, 0.16] },
      ],
    },
    {
      lines: [
        { kind: 'eyebrow', text: '22. Februar 2026', window: [0.15, 0.45] },
        {
          kind: 'headline',
          text: 'Am Anfang ein Bild.',
          variant: 'display',
          window: [0.155, 0.45],
        },
        { kind: 'line', text: 'Schön anzusehen. Unmöglich anzufassen.', window: [0.22, 0.45] },
      ],
    },
    {
      lines: [
        {
          kind: 'headline',
          text: 'Es sollte echtes Metall sein.',
          variant: 'display',
          window: [0.47, 0.6],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'counter',
          id: 'rebuild-parts',
          prefix: '',
          from: 1,
          to: 80,
          suffix: 'Einzelteile',
          window: [0.62, 0.88],
        },
        {
          kind: 'headline',
          text: 'Nachgebaut, Teil für Teil.',
          variant: 'display',
          window: [0.62, 0.88],
        },
      ],
    },
    {
      lines: [
        { kind: 'eyebrow', text: '31. Mai 2026', window: [0.88, 1] },
        {
          kind: 'headline',
          text: 'Zum ersten Mal vollständig.',
          variant: 'display',
          window: [0.88, 1],
        },
        { kind: 'caption', text: '80 Einzelteile.', window: [0.9, 1] },
      ],
    },
  ],
  printer: [
    {
      lines: [
        { kind: 'eyebrow', text: 'Der erste Drucker', window: [0.08, 0.5] },
        { kind: 'headline', text: 'Zu grob.', variant: 'poster', window: [0.08, 0.5] },
        {
          kind: 'line',
          text: 'Jede Schicht sichtbar. Auch Auffüllen half nicht.',
          window: [0.12, 0.5],
        },
      ],
    },
    {
      lines: [
        { kind: 'eyebrow', text: 'Der neue Drucker', window: [0.56, 1] },
        { kind: 'headline', text: 'Er druckt mit Licht.', variant: 'display', window: [0.56, 1] },
        { kind: 'monument', figure: '0,019 mm', window: [0.7, 1] },
        {
          kind: 'caption',
          text: 'Ein einzelner Lichtpunkt. Ein Viertel einer Haaresbreite.',
          window: [0.72, 1],
        },
      ],
    },
  ],
  'hollow-handle': [
    {
      lines: [
        { kind: 'eyebrow', text: 'Juli 2026', window: [0, 0.55] },
        { kind: 'headline', text: 'Ein hohler Stiel.', variant: 'display', window: [0, 0.55] },
        { kind: 'line', text: 'Gefüllt mit Rot und Weiß.', window: [0.08, 0.55] },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: 'Gerissen.', variant: 'poster', window: [0.6, 1] },
        {
          kind: 'line',
          text: 'Beim Entfernen der inneren Stützen. Seitdem ist der Stiel massiv.',
          window: [0.64, 1],
        },
      ],
    },
  ],
  backbone: [
    {
      lines: [
        { kind: 'eyebrow', text: '2. September 2026', window: [0, 0.28] },
        { kind: 'monument', figure: '32', window: [0.02, 0.28] },
        { kind: 'caption', text: 'Versionen bis zur endgültigen Form.', window: [0.02, 0.28] },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: 'Zu zart.', variant: 'poster', window: [0.3, 0.58] },
        {
          kind: 'line',
          text: 'Die feinsten Wände brachen. Also zehn Prozent größer.',
          window: [0.33, 0.48],
        },
        { kind: 'line', text: 'Hinten flach.', window: [0.5, 0.58] },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: 'Mit Rückgrat.', variant: 'display', window: [0.62, 1] },
        {
          kind: 'line',
          text: 'Eine Stütze im Hals. Eine Säule unter der Nadel. Von außen unsichtbar.',
          window: [0.66, 1],
        },
      ],
    },
  ],
  print: [
    { lines: [{ kind: 'staccato', text: 'Festgeklebt.', window: [0, 0.05] }] },
    { lines: [{ kind: 'staccato', text: 'Stützen gebrochen.', window: [0.04, 0.09] }] },
    { lines: [{ kind: 'staccato', text: 'Noch einmal.', window: [0.08, 0.13] }] },
    {
      lines: [
        { kind: 'eyebrow', text: '3. Juli 2026', window: [0.13, 0.21] },
        {
          kind: 'headline',
          text: 'Zum ersten Mal greifbar.',
          variant: 'display',
          window: [0.13, 0.21],
        },
      ],
    },
    { lines: [{ kind: 'headline', text: 'Kopfüber.', variant: 'poster', window: [0.205, 0.34] }] },
    {
      lines: [
        {
          kind: 'headline',
          text: 'Schicht für Schicht.',
          variant: 'display',
          window: [0.34, 0.46],
        },
      ],
    },
    { lines: [{ kind: 'headline', text: 'Aus Licht.', variant: 'display', window: [0.46, 0.6] }] },
    {
      lines: [
        { kind: 'headline', text: '14 Besen.', variant: 'display', window: [0.62, 0.9] },
        {
          kind: 'line',
          text: 'Vier Stunden pro Platte. Etwa jeder zehnte misslingt.',
          window: [0.64, 0.9],
        },
      ],
    },
    {
      lines: [
        { kind: 'line', text: 'In Alkohol gewaschen. Unter Licht nachgehärtet.', window: [0.9, 1] },
      ],
    },
  ],
  bath: [
    {
      lines: [
        { kind: 'eyebrow', text: 'Das Metall', window: [0, 0.28] },
        { kind: 'headline', text: 'Metall, das wächst.', variant: 'display', window: [0, 0.28] },
        {
          kind: 'line',
          text: 'In einem Bad, mit Strom, Schicht um Schicht.',
          window: [0.04, 0.28],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'headline',
          text: 'Kunststoff leitet keinen Strom.',
          variant: 'display',
          window: [0.3, 0.5],
        },
        {
          kind: 'line',
          text: 'Also zuerst ein Anstrich, dunkel wie Bleistift.',
          window: [0.33, 0.5],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'clock',
          id: 'bath-clock',
          fromSeconds: 0,
          toSeconds: 6 * 3600,
          scrub: [0.5, 0.88],
          size: 'full',
          window: [0.5, 0.89],
        },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: 'Sechs Stunden.', variant: 'display', window: [0.9, 1] },
        {
          kind: 'line',
          text: 'Für einen einzigen Besen. Danach Nickel, noch einmal zwei Stunden.',
          window: [0.91, 1],
        },
      ],
    },
  ],
  saga: [
    { lines: [{ kind: 'figure', figure: '16.', caption: 'Verbrannt.', window: [0.02, 0.16] }] },
    {
      lines: [
        { kind: 'figure', figure: '12.', caption: 'Wieder verbrannt.', window: [0.17, 0.28] },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: 'Zu nah.', variant: 'poster', window: [0.3, 0.44] },
        {
          kind: 'line',
          text: 'Zu viel Fläche für zu wenig Kupfer. Und zu wenig Abstand.',
          window: [0.32, 0.44],
        },
        {
          kind: 'caption',
          text: 'Rund 24 Stunden, bis der Fehler gefunden war.',
          window: [0.38, 0.44],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'figure',
          figure: '4.',
          caption: 'Größeres Bad. Mehr Abstand. Immer noch rau.',
          window: [0.45, 0.56],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'clock',
          id: 'saga-clock',
          fromSeconds: 0,
          toSeconds: 1.5 * 3600,
          scrub: [0.58, 0.645],
          size: 'compact',
          suffix: '× 4',
          window: [0.57, 0.66],
        },
        {
          kind: 'headline',
          text: 'Ein leitender Kupferlack.',
          variant: 'display',
          window: [0.57, 0.66],
        },
        { kind: 'line', text: 'Voller Strom ab der ersten Sekunde.', window: [0.59, 0.66] },
      ],
    },
    {
      lines: [
        {
          kind: 'compare',
          columns: [
            { figure: '6 h', label: '1 Besen' },
            { figure: '1,5 h', label: '4 Besen' },
          ],
          window: [0.66, 0.74],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'headline',
          text: 'Das Nickel wurde schwarz.',
          variant: 'display',
          window: [0.75, 0.86],
        },
        { kind: 'line', text: 'Beide Bäder verschmutzt.', window: [0.77, 0.86] },
      ],
    },
    { lines: [{ kind: 'headline', text: 'Neue Bäder.', variant: 'display', window: [0.87, 1] }] },
  ],
  metals: [
    {
      lines: [
        { kind: 'headline', text: 'Kupfer.', variant: 'display', window: [0.03, 0.2] },
        { kind: 'line', text: 'Anderthalb Stunden.', window: [0.03, 0.2] },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: 'Nickel.', variant: 'display', window: [0.25, 0.43] },
        { kind: 'line', text: 'Eine Viertelstunde.', window: [0.25, 0.43] },
      ],
    },
    {
      fade: 0.025,
      lines: [
        { kind: 'headline', text: 'Gold.', variant: 'poster', window: [0.48, 0.8] },
        { kind: 'monument', figure: '24', window: [0.62, 0.8] },
        { kind: 'caption', text: '24 Karat. Echtes Gold.', window: [0.62, 0.8] },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: 'Unter dem Gold.', variant: 'display', window: [0.82, 1] },
        { kind: 'line', text: 'Kunststoff, Kupfer, Nickel.', window: [0.84, 1] },
      ],
    },
  ],
  colour: [
    {
      lines: [
        {
          kind: 'counter',
          id: 'colour-fields',
          prefix: 'Feld',
          from: 1,
          to: 18,
          suffix: '',
          window: [0, 0.78],
        },
        { kind: 'headline', text: 'Tropfen für Tropfen.', variant: 'display', window: [0.02, 0.4] },
        {
          kind: 'line',
          text: 'Rot und Weiß, gesetzt mit einer feinen Nadel.',
          window: [0.06, 0.4],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'line',
          text: 'Die Farbe läuft von selbst bis an die goldene Kante.',
          window: [0.42, 0.78],
        },
        {
          kind: 'caption',
          text: 'Geplant war eine gedruckte Schablone. Zu fein, um damit zu arbeiten.',
          window: [0.55, 0.78],
        },
      ],
    },
    {
      unshaded: true,
      lines: [
        { kind: 'monument', figure: '1.800', window: [0.82, 1] },
        {
          kind: 'caption',
          text: 'Farbfelder auf 100 Ansteckern. Jedes von Hand.',
          window: [0.82, 1],
        },
      ],
    },
  ],
  explode: [
    {
      lines: [
        {
          kind: 'counter',
          id: 'explode-parts',
          prefix: '',
          from: 0,
          to: 83,
          suffix: 'Teile',
          window: [0.2, 0.6],
          monument: true,
        },
        {
          kind: 'headline',
          text: 'Was aussieht wie ein Stück …',
          variant: 'display',
          window: [0, 0.2],
        },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: '83 Teile.', variant: 'poster', window: [0.58, 0.85] },
        { kind: 'line', text: 'Jedes einzeln gestaltet.', window: [0.62, 0.85] },
      ],
    },
    {
      lines: [
        {
          kind: 'headline',
          text: 'Gedruckt in einem Stück.',
          variant: 'display',
          window: [0.86, 1],
        },
      ],
    },
  ],
  universe: [
    {
      lines: [
        { kind: 'headline', text: 'Rund 100 Stück.', variant: 'display', window: [0.04, 0.18] },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: 'Fast ein Jahr.', variant: 'display', window: [0.18, 0.3] },
      ],
    },
    {
      lines: [
        {
          kind: 'headline',
          text: 'Drei Monate davon: nur Versuche.',
          variant: 'display',
          window: [0.3, 0.44],
        },
        { kind: 'line', text: 'Zu grob. Zu zart. Zu nah.', window: [0.33, 0.44] },
      ],
    },
    {
      lines: [
        { kind: 'eyebrow', text: 'Einer davon gehört dir.', window: [0.58, 1] },
        {
          kind: 'headline',
          text: 'Der Mittelpunkt des Universums.',
          variant: 'display',
          window: [0.62, 1],
        },
        { kind: 'line', text: '4,3 Zentimeter lang. Gemacht für das Revers.', window: [0.68, 1] },
      ],
    },
  ],
  specs: [],
};

export const PIN_LOAD_COPY = {
  label: 'Laden',
  slow: 'Gold braucht Zeit.',
  scrollCue: 'Scrollen',
} as const;

export const PIN_TRUE_SIZE_COPY = {
  headline: 'In Originalgröße.',
  line: 'Leg deinen daneben.',
  caption: 'Je nach Bildschirm ungefähr.',
} as const;

export interface PinSpec {
  label: string;
  value: string;
  detail?: string;
}

export const PIN_SPECS_EYEBROW = 'Technische Daten';

export const PIN_SPECS: readonly PinSpec[] = [
  { label: 'Länge', value: '4,3 cm' },
  { label: 'Breite', value: '2,1 cm' },
  { label: 'Dicke', value: '4,5 mm' },
  { label: 'Teile', value: '83', detail: 'gedruckt in einem Stück' },
  { label: 'Versionen', value: '32' },
  { label: 'Lichtpunkt', value: '0,019 mm' },
  { label: 'Pro Druck', value: '14 Besen', detail: '4 Stunden' },
  { label: 'Metall', value: '24 Karat', detail: 'Kupfer, Nickel, Gold' },
  { label: 'Farbe', value: '18 Felder', detail: 'von Hand gefüllt' },
  { label: 'Rückseite', value: 'flach', detail: 'mit Nadel und Verschluss' },
  { label: 'Auflage', value: 'rund 100' },
  { label: 'Dauer', value: 'fast ein Jahr' },
];

export const PIN_EXPLORE_COPY = {
  open: 'In die Hand nehmen',
  close: 'Schließen',
  hintTouch: 'Ziehen zum Drehen. Zwei Finger zum Zoomen.',
  hintPointer: 'Ziehen zum Drehen. Scrollen zum Zoomen.',
  views: { gold: 'Gold', xray: 'Röntgen', parts: '83 Teile' },
  viewsLabel: 'Ansicht',
  dialogLabel: 'Der Besen',
  xrayCaption: 'Rückgrat im Hals · Säule unter der Nadel',
  partsCaption: '83 Teile · gedruckt in einem Stück',
  partsApart: 'Zerlegt',
  partsLaid: 'Ausgelegt',
} as const;

export const PIN_HOME_LINK = 'Zur Website des FCC';

export const PIN_FALLBACK_INTRO =
  'Dieses Gerät zeigt den Besen nicht in 3D. Die Geschichte bleibt dieselbe.';

export const PIN_PART_LABELS = {
  enamel: '18 Farbfelder',
  confetti: '5 Konfetti',
  masks: '2 Masken · 1 Narrenkappe',
  letters: '3 Buchstaben',
  bristles: '28 Borsten',
  binding: '23 Teile Bindung',
  neckRods: '16 Stäbe im Hals',
  pole: '5 Teile Stiel',
} as const;

export type PinPartLabelId = keyof typeof PIN_PART_LABELS;

export const PIN_PART_LABEL_ORDER: readonly PinPartLabelId[] = [
  'enamel',
  'confetti',
  'masks',
  'letters',
  'bristles',
  'binding',
  'neckRods',
  'pole',
];
