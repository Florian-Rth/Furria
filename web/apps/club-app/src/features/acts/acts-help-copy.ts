export const ACTS_HELP_SPOTS = {
  health: 'help-acts-health',
  kinds: 'help-acts-kinds',
} as const;

export const ACTS_HELP_COPY = {
  catalogue: {
    title: 'Alle Sessionsauftritte',
    text: 'Hier stehen alle Sessionsauftritte der Session – nach Gruppen sortiert, Ablaufpunkte ohne Gruppe am Ende. Anlegen musst du vor dem Planen nichts: Wird eine Gruppe in einen Ablauf eingeplant, entsteht ihr Sessionsauftritt von selbst.',
    groups:
      'Eine Gruppe mit „noch kein Sessionsauftritt“ hat in dieser Session noch keinen. Hier legst du nur Besonderes an – einen zweiten Tanz einer Gruppe oder einen Ablaufpunkt.',
    session:
      'Gibt es Sessionsauftritte aus mehreren Sessions, wählst du die Session oben über der Liste.',
  },
  carriers: {
    title: 'Wer mehrfach dabei ist',
    text: 'Der Ring zählt, wie viele Leute in mehreren Sessionsauftritten stehen. Tippe unter „Mehrfach dabei“ eine Person an, dann leuchten ihre Sessionsauftritte auf.',
    filters:
      'Die Filter zeigen nur die Sessionsauftritte einer Art, die Ablaufpunkte oder das Archiv.',
  },
  row: {
    title: 'Ein Sessionsauftritt',
    text: 'Unter dem Namen steht, wer dabei ist und in wie vielen Abläufen er schon steht, darunter seine Wünsche. Rechts siehst du, wie viele davon auch in anderen Sessionsauftritten stehen.',
    open: 'Tippe einen Sessionsauftritt an, um Name, Gruppe, Session und Wünsche zu ändern oder ihn zu archivieren. Ein Sessionsauftritt einer Gruppe hat die Gruppenart seiner Gruppe als Art; ein Ablaufpunkt ohne Gruppe bekommt eine Art aus der Liste und gehört zu keiner Session.',
  },
  kinds: {
    title: 'Arten',
    text: 'Unter „Arten“ stehen die Gruppenarten und eure eigenen Arten für Ablaufpunkte. Dort legst du eigene Arten an und stellst ein, welche Arten in keinem Ablauf direkt hintereinander stehen sollen.',
  },
  create: {
    title: 'Neuer Sessionsauftritt',
    text: 'Mit dem Plus oben legst du einen Sessionsauftritt an. Auftritte einer Gruppe, deren Gruppenart den Übungsraum hat, bekommen ihn, sobald sie angelegt sind.',
    wishes:
      '„Muss“ ist ein fester Wunsch für den Platz im Ablauf, „Möglichst“ gilt, wenn es passt.',
  },
} as const;
