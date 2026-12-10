import type { EveningKind } from './event-form';

export const EVENT_EDITOR_HELP_SPOTS = {
  kind: 'help-event-kind',
  title: 'help-event-title',
  picture: 'help-event-picture',
  schedule: 'help-event-schedule',
  texts: 'help-event-texts',
  tickets: 'help-event-tickets',
} as const;

export const EVENT_EDITOR_HELP_COPY = {
  kind: {
    title: 'Veranstaltung oder Generalprobe',
    text: 'Eine Veranstaltung hat Karten und erscheint nach dem Veröffentlichen auf der Website. Eine Generalprobe hat weder Karten noch Website: Sie steht sofort im Kalender aller Mitglieder, du planst nur Ablauf und Saal.',
    notify:
      'Mit „Benachrichtigen“ bekommt der ganze Verein beim Anlegen eine Push-Nachricht, die WhatsApp-Gruppe einen Beitrag. Verschiebst du eine so angekündigte Generalprobe später, erfahren das alle Mitglieder.',
  },
  picture: {
    title: 'Titel und Bild',
    text: 'Das Bild zeigt den Abend auf der Website und im Kalender. Lade es mit „Hochladen“ hoch oder nimm eins „Aus der Galerie“; über „Zuschnitt“ wählst du den Ausschnitt.',
    live: 'Ein neues Bild gilt sofort – dafür musst du nicht speichern.',
  },
  schedule: {
    title: 'Wann und wo',
    text: 'Tag, Beginn und Ort sind Pflicht. Für Einlass und Beginn kannst du 14:11, 20:11 oder 21:11 mit einem Tipp wählen.',
    dressRehearsal:
      'Tag, Beginn und Ort sind Pflicht. Für den Beginn kannst du 14:11, 20:11 oder 21:11 mit einem Tipp wählen.',
  },
  texts: {
    title: 'Texte für die Website',
    text: 'Die Kurzbeschreibung ist ein Satz, der Lust auf den Abend macht. Die ausführliche Beschreibung erzählt von Programm und Mitwirkenden – ohne Formatierung.',
  },
  tickets: {
    title: 'Karten',
    text: 'Mit Preis, Vorverkaufsstart und mindestens einer Vorverkaufsstelle ist der Schritt Karten erledigt. Der Altershinweis ist freiwillig.',
    newPlace: 'Fehlt eine Vorverkaufsstelle in der Liste, legst du sie mit „Ort anlegen“ neu an.',
  },
  save: {
    title: 'Speichern',
    create:
      '„Anlegen“ speichert den Abend. Er bleibt in Vorbereitung und erscheint erst auf der Website, wenn du ihn auf seiner Seite veröffentlichst.',
    edit: '„Speichern“ übernimmt deine Änderungen.',
    dressRehearsal: '„Anlegen“ speichert die Generalprobe und stellt sie sofort in den Kalender.',
    publish: 'Zum Veröffentlichen braucht der Abend außerdem Einlass, Ort, Beschreibung und Bild.',
  },
} as const;

export const toSavingHelp = (isEditing: boolean, kind: EveningKind): string => {
  if (isEditing) {
    return EVENT_EDITOR_HELP_COPY.save.edit;
  }

  return kind === 'dressRehearsal'
    ? EVENT_EDITOR_HELP_COPY.save.dressRehearsal
    : EVENT_EDITOR_HELP_COPY.save.create;
};
