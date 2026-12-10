import type { KkEntryKindGlyphKind } from '@furria/ui/KkEntryKindGlyph';
import { ENTRY_LOOK_LABELS } from '@/lib/calendar-copy';
import { WHOLE_CLUB_AUDIENCE_LABEL } from './calendar-agenda-copy';

export interface CalendarHelpDetailSample {
  kind: KkEntryKindGlyphKind;
  kindLabel: string;
  title: string;
  when: string;
  venue: string;
  audience: string;
}

export const TRAINING_DETAIL_SAMPLE: CalendarHelpDetailSample = {
  kind: 'training',
  kindLabel: ENTRY_LOOK_LABELS.training,
  title: 'Training',
  when: 'Di 24.11. · 19:00 – 21:00 Uhr',
  venue: 'Turnhalle',
  audience: 'Tanzgarde',
};

export const DRESS_REHEARSAL_DETAIL_SAMPLE: CalendarHelpDetailSample = {
  kind: 'dressRehearsal',
  kindLabel: ENTRY_LOOK_LABELS.dressRehearsal,
  title: 'Generalprobe',
  when: 'Sa 9.1. · 19:11 Uhr',
  venue: 'Bürgerhaus',
  audience: WHOLE_CLUB_AUDIENCE_LABEL,
};
