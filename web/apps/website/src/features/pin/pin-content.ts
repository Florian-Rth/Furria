import type { PinSectionId } from './pin-sections';

export type PinWindow = readonly [number, number];

export type PinHeadlineVariant = 'poster' | 'display';

export type PinCopyLine =
  | { kind: 'eyebrow'; text: string; window: PinWindow; cue?: number }
  | {
      kind: 'headline';
      text: string;
      variant: PinHeadlineVariant;
      window: PinWindow;
      cue?: number;
      level?: 'h1';
      shimmer?: true;
    }
  | { kind: 'line'; text: string; window: PinWindow; cue?: number }
  | { kind: 'caption'; text: string; window: PinWindow }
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
    };

export type PinCounterId = 'explode-parts';

export interface PinBeat {
  lines: readonly PinCopyLine[];
  fade?: number;
  unshaded?: true;
}

const OPENING_WINDOW: PinWindow = [0, 0.6];

export const PIN_OPENING_FADE = 0.25;

export const PIN_COPY: Record<PinSectionId, readonly PinBeat[]> = {
  opening: [
    {
      fade: PIN_OPENING_FADE,
      lines: [
        { kind: 'eyebrow', text: 'FCC · Session 2026/27', window: OPENING_WINDOW, cue: 1.4 },
        {
          kind: 'headline',
          text: 'Unser Pin.',
          variant: 'poster',
          window: OPENING_WINDOW,
          cue: 2,
          level: 'h1',
          shimmer: true,
        },
      ],
    },
  ],
  flight: [
    {
      lines: [
        { kind: 'line', text: 'Gold, Rot und Weiß.', window: [0.82, 0.975] },
        { kind: 'line', text: 'In den Farben des FCC.', window: [0.87, 0.975] },
      ],
    },
  ],
  picture: [
    {
      lines: [
        {
          kind: 'headline',
          text: 'Am Anfang stand eine Vision.',
          variant: 'display',
          window: [0.155, 0.6],
        },
        { kind: 'line', text: 'Das Ziel: ein Pin aus echtem Metall.', window: [0.22, 0.6] },
      ],
    },
    {
      lines: [
        {
          kind: 'headline',
          text: 'Teil für Teil nachgebaut.',
          variant: 'display',
          window: [0.62, 0.88],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'headline',
          text: 'Das Modell ist fertig.',
          variant: 'display',
          window: [0.88, 1],
        },
      ],
    },
  ],
  backbone: [
    {
      lines: [
        { kind: 'monument', figure: '32', window: [0.02, 0.26] },
        { kind: 'caption', text: 'Entwürfe bis zur endgültigen Form.', window: [0.02, 0.26] },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: 'Innen verstärkt.', variant: 'display', window: [0.44, 1] },
      ],
    },
  ],
  print: [
    {
      lines: [
        {
          kind: 'headline',
          text: 'Aus flüssigem Harz.',
          variant: 'display',
          window: [0.06, 0.2],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'headline',
          text: 'Schicht für Schicht.',
          variant: 'display',
          window: [0.27, 0.6],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'headline',
          text: '14 Pins in vier Stunden.',
          variant: 'display',
          window: [0.79, 1],
        },
      ],
    },
  ],
  bath: [
    {
      lines: [
        { kind: 'headline', text: 'Dann das Metall.', variant: 'display', window: [0, 0.28] },
        {
          kind: 'line',
          text: 'Im Bad wächst Metall auf den Kunststoff.',
          window: [0.04, 0.28],
        },
      ],
    },
    {
      lines: [
        {
          kind: 'line',
          text: 'Zuerst ein leitender Anstrich.',
          window: [0.33, 0.58],
        },
      ],
    },
  ],
  saga: [],
  metals: [
    {
      lines: [{ kind: 'headline', text: 'Kupfer.', variant: 'display', window: [0.02, 0.125] }],
    },
    {
      lines: [{ kind: 'headline', text: 'Nickel.', variant: 'display', window: [0.285, 0.37] }],
    },
    {
      fade: 0.025,
      lines: [
        { kind: 'headline', text: 'Gold.', variant: 'poster', window: [0.515, 0.8] },
        { kind: 'line', text: '24 Karat Echtgold.', window: [0.6, 0.8] },
      ],
    },
    {
      lines: [
        { kind: 'headline', text: 'Drei Schichten Metall.', variant: 'display', window: [0.82, 1] },
        { kind: 'line', text: 'Kupfer, Nickel, Gold.', window: [0.84, 1] },
      ],
    },
  ],
  colour: [
    {
      fade: 0.005,
      lines: [
        {
          kind: 'headline',
          text: 'Tropfen für Tropfen.',
          variant: 'display',
          window: [0.015, 0.4],
        },
        {
          kind: 'line',
          text: 'Rot und Weiß, von Hand gesetzt.',
          window: [0.015, 0.4],
        },
      ],
    },
    {
      unshaded: true,
      lines: [
        { kind: 'monument', figure: '1.800', window: [0.82, 1] },
        {
          kind: 'caption',
          text: 'Farbfelder. Jedes von Hand gefüllt.',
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
          text: 'Ein einzigartiger Pin.',
          variant: 'display',
          window: [0.86, 1],
        },
      ],
    },
  ],
  universe: [
    {
      lines: [
        { kind: 'headline', text: 'Rund 100 Stück.', variant: 'display', window: [0.12, 0.7] },
      ],
    },
  ],
  specs: [],
};

export const PIN_LOAD_COPY = {
  label: 'Laden',
  slow: 'Lädt noch.',
} as const;

export interface PinSpec {
  label: string;
  value: string;
  detail?: string;
}

export const PIN_SPECS_EYEBROW = 'Im Überblick';

export const PIN_SPECS: readonly PinSpec[] = [
  { label: 'Dauer', value: 'Fast ein Jahr', detail: 'von der Vision bis zum Pin' },
  { label: 'Größe', value: '4,3 × 2,1 cm' },
  { label: 'Entwürfe', value: '32', detail: 'bis zur endgültigen Form' },
  { label: 'Teile', value: '83', detail: 'gedruckt in einem Stück' },
  { label: 'Druck', value: '4 Stunden', detail: 'pro Platte mit 14 Pins' },
  { label: 'Galvanik', value: '3 Monate', detail: 'Versuche bis zur ersten glänzenden Schicht' },
  { label: 'Metall', value: '3 Schichten', detail: 'Kupfer, Nickel, 24 Karat Gold' },
  { label: 'Kupfer', value: '2 Stunden', detail: 'pro Bad mit 4 Pins' },
  { label: 'Nickel', value: '30 Minuten', detail: 'pro Bad mit 4 Pins' },
  { label: 'Gold', value: '1 Minute', detail: 'pro Pin' },
  { label: 'Farbfelder', value: '1.800', detail: 'Tropfen für Tropfen von Hand' },
  { label: 'Auflage', value: 'Rund 100' },
];

export const PIN_EXPLORE_COPY = {
  open: 'In die Hand nehmen',
  close: 'Schließen',
  hintTouch: 'Ziehen zum Drehen. Zwei Finger zum Zoomen.',
  hintPointer: 'Ziehen zum Drehen. Scrollen zum Zoomen.',
  views: { gold: 'Gold', xray: 'Röntgen', parts: '83 Teile' },
  viewsLabel: 'Ansicht',
  dialogLabel: 'Dein Pin',
  xrayCaption: 'Die Verstärkung im Inneren',
  partsCaption: '83 Teile · gedruckt in einem Stück',
  partsApart: 'Zerlegt',
  partsLaid: 'Ausgelegt',
} as const;

export const PIN_HOME_LINK = 'Zur Website des FCC';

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
