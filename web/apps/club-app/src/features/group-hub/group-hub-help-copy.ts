export const HUB_HELP_SPOTS = {
  usualTimes: 'help-usual-times',
  calendar: 'help-calendar',
  dances: 'help-dances',
  people: 'help-people',
  history: 'help-history',
} as const;

export const HUB_HELP_ADMIN_CHIP = 'Gruppen-Admin';

export const HUB_HELP_COPY = {
  usualTimes: {
    title: 'Wann ihr trainiert',
    text: 'Die Wochenleiste zeigt eure festen Trainingstage, darunter stehen Uhrzeit, Dauer und Ort.',
    manage:
      'Mit „+ Trainingszeit“ legst du einen neuen Wochentermin an. Tippe eine Zeit an, um sie zu ändern.',
  },
  calendar: {
    title: 'Eure nächsten Termine',
    text: 'Trainings und Termine der Gruppe. Sag direkt in der Zeile zu oder ab – über „Alle Termine“ geht es in den Kalender.',
    manage:
      'Mit „+ Training“ setzt du einen Termin an. Tag und Uhrzeit aus euren festen Zeiten sind schon eingetragen.',
  },
  dances: {
    title: 'Übungsraum',
    text: 'Der Übungsraum der Gruppe für diese Session: dein Platz, wie viele Schritte und Videos es schon gibt. Antippen öffnet Üben und Schritte, das „i“ erklärt den Übungsraum. Hat die Gruppe zwei Tänze, hat jeder eine Zeile. Darunter liegen die Tänze früherer Sessionen.',
    manage:
      'Ist der Übungsraum noch leer, richtest du ihn mit „Einrichten“ ein. Unter „Mehr“ › „Tänze“ benennst du Tänze um, archivierst sie oder legst einen weiteren Tanz an. Plätze verteilst du in den Einstellungen des Tanzes.',
  },
  people: {
    title: 'Wer dabei ist',
    text: 'Alle in der Gruppe, mit den Gruppen-Admins vorne. Tippe ein Bild an, um mehr über die Person zu sehen.',
    manage:
      'Mit „+ Mitglied“ nimmst du jemanden in die Gruppe auf – auch Leute, die nicht Mitglied im Verein sind.',
    intake:
      'Wer noch gar nicht in der App ist, trägt sich über „QR‑Code erstellen“ per Handy selbst ein und landet direkt in eurer Gruppe.',
  },
  settings: {
    title: 'Bild, Farbe und Beschreibung',
    text: 'Über das Zahnrad oben änderst du Bild, Farbe und Beschreibung der Gruppe.',
  },
  history: {
    title: 'Geschichte',
    text: 'Ganz unten steht, wer früher in der Gruppe war und wer sie geleitet hat.',
  },
} as const;

export const GROUP_PRINT_LOGOS_HELP: readonly { title: string; text: string }[] = [
  {
    title: 'Drucklogos',
    text: 'Die Logos deiner Gruppe für Klamotten. Mitglieder der Gruppe wählen sie beim Personalisieren.',
  },
  {
    title: 'Hochladen',
    text: 'SVG wird als Folie geplottet. PNG, JPEG oder WebP kommen als Druck. Ohne Namen gilt der Dateiname.',
  },
  {
    title: 'Ausblenden',
    text: 'Ausgeblendete Logos stehen nicht mehr zur Wahl. Bestehende Bestellungen behalten sie.',
  },
];
