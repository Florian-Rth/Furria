export const LIST_HELP_COPY = {
  list: {
    title: 'Welche Abende hier stehen',
    text: 'Oben steht der Abend, der gerade live läuft. Darunter die kommenden Veranstaltungen, die nächste zuerst, danach vergangene.',
    states:
      '„Bereit“ geht live, „Nur Probelauf“ ist noch in Vorbereitung, „Noch kein Ablauf“ hat keinen Auftritt im Ablauf.',
  },
  trial: {
    title: 'Probelauf',
    text: 'Ein Probelauf spielt den Abend komplett durch. Nur wer Live-Regie führen darf, sieht ihn; Benachrichtigungen gehen nur an dich.',
  },
} as const;

export const DESK_HELP_COPY = {
  start: {
    title: 'Live starten',
    text: '„Live starten“ beginnt den Abend mit noch niemandem auf der Bühne. Die erste Gruppe bekommt dabei ihren Aufstellen-Ruf.',
    one: 'Es kann immer nur ein Abend live sein. „Probelauf“ geht immer, auch neben einem Abend, der live ist.',
  },
  next: {
    title: 'Weiter und Zurück',
    text: '„Weiter“ holt den nächsten Auftritt auf die Bühne, beim letzten heißt der Knopf „Ende des Abends“. „Zurück“ nimmt den letzten Schritt zurück.',
    devices:
      'Mehrere Geräte können gleichzeitig Regie führen und zeigen immer denselben Stand. Tippen zwei gleichzeitig auf „Weiter“, geht es nur einen Schritt weiter.',
  },
  waiting: {
    title: 'Wartende Benachrichtigungen',
    text: 'Aufstellen-Rufe und „Reihenfolge geändert“ warten zehn Sekunden, bevor sie rausgehen. Stimmen sie dann nicht mehr – etwa nach „Zurück“ –, gehen sie gar nicht raus.',
  },
  end: {
    title: 'Live beenden',
    text: '„Live beenden“ oben beendet den Abend sofort. Nicht gelaufene Auftritte bleiben offen. „Zurück“ öffnet den Abend wieder.',
  },
} as const;
