export const EDIT_HELP = {
  line: {
    title: 'Alles an der Linie',
    text: 'Ziehe die Musik unter die Linie. Unten stehen die Werkzeuge für das, was gerade an der Linie liegt.',
  },
  songs: {
    title: 'Songs',
    text: 'Tippe einen Song in der Musikspur an, um ihn zuzuschneiden, an der Linie zu teilen, durch eine neue Datei zu ersetzen oder zu entfernen. Das Noten-Symbol links öffnet die Liste der Songs: Reihenfolge, Entfernen und Einfügen.',
  },
  add: {
    title: 'Song hinzufügen',
    text: 'Am Ende der Musik steht „Song hinzufügen“. Eine Datei öffnet gleich das Zuschneiden, mehrere Dateien kommen ganz und in ihrer Reihenfolge hinten dazu.',
  },
  replace: {
    title: 'Ersetzen',
    text: 'Eine neue Fassung eines Songs ersetzt ihn sofort. Steckt in der Datei auch der Song davor oder danach, kannst du ihn mit ersetzen. Schritte, Aufstellungen und Videos ziehen mit; was nicht sicher zuzuordnen ist, steht in Gelb da.',
  },
  crop: {
    title: 'Zuschneiden',
    text: 'Beim Zuschneiden liegt der ganze Song auf der Spur. Setze „Anfang hier“ und „Ende hier“ an der Linie und verschiebe fein mit den Knöpfen darunter. Schritte, die ihre Musik verlieren würden, stehen in Gelb da.',
  },
  undo: {
    title: 'Rückgängig',
    text: 'Nach jeder größeren Änderung steht oben, was passiert ist. „Rückgängig“ nimmt sie zurück, bis du die nächste Änderung machst.',
  },
  saved: {
    title: 'Speichern',
    text: 'Alles wird von selbst gespeichert. Steht dort „Nicht gespeichert“, tippe darauf, um es noch einmal zu versuchen.',
  },
  more: {
    title: 'Verlauf und Einstellungen',
    text: 'Die drei Punkte öffnen den Verlauf mit allen gespeicherten Fassungen und die Einstellungen des Tanzes.',
  },
} as const;
