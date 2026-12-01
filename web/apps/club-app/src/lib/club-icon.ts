import type { KkClubIcon } from '@furria/ui/club-icon';
import { isKkClubIcon, KK_CLUB_ICONS } from '@furria/ui/club-icon';
import { z } from 'zod';

export const ClubIconSchema = z.enum(KK_CLUB_ICONS);
export type ClubIcon = z.infer<typeof ClubIconSchema>;

const toKnownClubIcon = (icon: string | null): ClubIcon | null =>
  icon !== null && isKkClubIcon(icon) ? icon : null;

export const ReceivedClubIconSchema = z.string().nullable().transform(toKnownClubIcon);

export const CLUB_ICON_FIELD_LABEL = 'Symbol';
export const NO_CLUB_ICON_LABEL = 'Kein Symbol';

const CLUB_ICON_LABELS: Record<KkClubIcon, string> = {
  crown: 'Krone',
  scepter: 'Zepter',
  jesterCap: 'Narrenkappe',
  chain: 'Amtskette',
  viceCrown: 'Vize-Krone',
  childCrown: 'Kinderkrone',
  laurel: 'Lorbeer',
  medal: 'Orden',
  gavel: 'Hammer',
  briefcase: 'Aktentasche',
  quill: 'Feder',
  ledger: 'Kassenbuch',
  euro: 'Euro',
  bolt: 'Blitz',
  shield: 'Schild',
  camera: 'Kamera',
  sparkle: 'Funkeln',
  mic: 'Mikrofon',
  musicNote: 'Note',
  drum: 'Trommel',
  mask: 'Maske',
  megaphone: 'Megafon',
  star: 'Stern',
  trophy: 'Pokal',
  flag: 'Fahne',
  key: 'Schlüssel',
  shirt: 'Kostüm',
  pen: 'Stift',
  wrench: 'Werkzeug',
  palette: 'Palette',
  heart: 'Herz',
  mug: 'Krug',
  calendar: 'Kalender',
  whistle: 'Pfeife',
  broom: 'Besen',
  jingleBell: 'Schelle',
  castle: 'Burg',
  diamond: 'Juwel',
  handshake: 'Handschlag',
  child: 'Kind',
  confetti: 'Konfetti',
  rocket: 'Rakete',
  fruit: 'Obst',
  singer: 'Sänger',
  woodOven: 'Holzofen',
  chicken: 'Huhn',
  pearl: 'Perle',
  seaShell: 'Muschel',
  prince: 'Prinz',
};

export const toClubIconLabel = (icon: KkClubIcon): string => CLUB_ICON_LABELS[icon];
