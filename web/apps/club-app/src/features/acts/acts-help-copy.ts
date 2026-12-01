export const ACTS_HELP_SPOTS = {
  health: 'help-acts-health',
} as const;

export const ACTS_HELP_COPY = {
  catalogue: {
    title: 'Alle Sessionsauftritte',
    text: 'Hier stehen alle Sessionsauftritte, die ihr in die Abläufe der Session einplanen könnt – nach Gruppen sortiert, Ablaufpunkte ohne Gruppe am Ende.',
    session:
      'Gibt es Sessionsauftritte aus mehreren Sessions, wählst du die Session oben über der Liste.',
  },
  carriers: {
    title: 'Wer mehrfach dabei ist',
    text: 'Der Ring zählt, wie viele Leute in mehreren Sessionsauftritten stehen. Tippe unter „Mehrfach dabei“ eine Person an, dann leuchten ihre Sessionsauftritte auf.',
    filters: 'Die Filter zeigen nur Tänze, Reden, Musik, Shows, Ablaufpunkte oder das Archiv.',
  },
  row: {
    title: 'Ein Sessionsauftritt',
    text: 'Unter dem Namen steht, wer dabei ist und in wie vielen Abläufen er schon steht, darunter seine Wünsche. Rechts siehst du, wie viele davon auch in anderen Sessionsauftritten stehen.',
    open: 'Tippe einen Sessionsauftritt an, um Name, Art, Session, Gruppe und Wünsche zu ändern oder ihn zu archivieren.',
  },
  create: {
    title: 'Neuer Sessionsauftritt',
    text: 'Mit dem Plus oben legst du einen Sessionsauftritt an. Auftritte einer Gruppe, deren Gruppenart den Probenraum hat, bekommen ihn, sobald sie angelegt sind.',
    wishes:
      '„Muss“ ist ein fester Wunsch für den Platz im Ablauf, „Möglichst“ gilt, wenn es passt.',
  },
} as const;
