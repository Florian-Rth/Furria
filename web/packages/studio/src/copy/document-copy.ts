import type { EditorNote } from '@furria/studio/studio-editor';

export const EDITOR_NOTE_TEXT: Record<EditorNote['kind'], string> = {
  replayed: 'Jemand hat gleichzeitig geändert – deine Änderungen liegen jetzt darüber.',
  rejected:
    'Eine Änderung ließ sich nicht speichern. Das Studio zeigt wieder den gespeicherten Stand.',
  undoDropped: 'Ältere Schritte lassen sich nach der Änderung nicht mehr rückgängig machen.',
};

export const EDITOR_NOTE_GROUP = 'act-studio-document';
