export const EDIT_HELP = {
  line: {
    title: 'Alles an der Linie',
    text: 'Ziehe die Musik unter die Linie. Unten stehen die Werkzeuge für das, was gerade an der Linie liegt.',
  },
  tablet: {
    title: 'Auf dem Tablet',
    text: 'Quer gehalten liegen Bühne, Musik und Abspielen links. Rechts stehen das Video und alle Werkzeuge; was am Handy unter „Mehr“ oder in einem eigenen Fenster liegt, steht dort direkt.',
  },
  newSteps: {
    title: 'Neue Schritte',
    text: 'Stelle die Linie in Musik ohne Schritt und tippe „Schritt beginnt hier“. Die Musik läuft los; tippe „Schritt endet hier“ am Ende jedes Schritts, der nächste beginnt dort. Am nächsten vorhandenen Schritt hält die Musik an. Die Pfeile verschieben das zuletzt getippte Ende um einen Schlag, „Fertig“ legt die Schritte an.',
  },
  steps: {
    title: 'Schritte',
    text: 'Liegt die Linie in einem Schritt, teilt „Teilen“ ihn an der Linie und die Pfeile verschieben sein Ende um einen Schlag. Unter „Mehr“ benennst du ihn, legst ihn mit dem nächsten zusammen oder löschst ihn; seine Musik bleibt dann ohne Schritt.',
  },
  swap: {
    title: 'Tauschen',
    text: 'Unter „Mehr“ startet „Tauschen“. Ziehe einen zweiten Schritt unter die Linie und tippe „Tauschen“: Name und Aufstellung der beiden Schritte tauschen, die Musik bleibt, wo sie ist. Die Wege passen sich der Länge des neuen Platzes an.',
  },
  parts: {
    title: 'Teile',
    text: 'Unter „Mehr“ beginnt mit „Teil beginnt hier“ ein Teil am Schritt an der Linie. Er reicht bis zum nächsten Teil oder bis zum letzten Schritt; liegt der Schritt schon in einem Teil, wird dieser dort geteilt. „Teil endet hier“ kürzt einen Teil oder verlängert den Teil davor bis hierher. Dort benennst du den Teil auch oder löst ihn auf, die Schritte bleiben.',
  },
  formation: {
    title: 'Aufstellung',
    text: '„Aufstellung“ zeigt, wo alle stehen, wenn der Schritt beginnt. Tippe einen Platz an, um ihn zu wählen, und ziehe ihn an seinen Platz; gewählte Plätze ziehen zusammen. Mit „Auswählen“ nimmt jedes Antippen einen Platz dazu oder wieder heraus, „Alle“ wählt alle. Ein geänderter Platz wechselt, wenn der Schritt beginnt – niemand läuft von selbst. Beim Abspielen tanzt die Bühne mit der Musik, und die kleinen Bilder springen zum Schritt an der Linie; hältst du an, stellst du diesen Schritt. Die kleinen Bilder darunter wechseln zu den anderen Schritten und zum „Schluss“, wo alle am Ende des Tanzes stehen. Ein Schritt ohne eigene Aufstellung behält die davor. Wer noch keinen Platz auf der Bühne hat, wartet blass vorne; ziehe ihn an seinen Platz.',
  },
  shapes: {
    title: 'Formen und Übernehmen',
    text: '„Formen“ stellt die gewählten Plätze oder alle in eine Linie, einen Kreis, einen Block oder eine Reihe; jeder nimmt dabei den kürzesten Weg, sodass sich keine Wege kreuzen. „Spiegeln“ tauscht links und rechts. „Übernehmen“ setzt die Aufstellung eines anderen Schritts ein.',
  },
  walk: {
    title: 'Hinlaufen und Laufen',
    text: '„Hinlaufen“ lässt alle, deren Platz sich ändert, auf geradem Weg in den Schritt laufen: in den letzten acht Zählzeiten davor, sodass sie da sind, wenn er beginnt. Danach heißt die Kachel „Laufen“. Dort zeigt die Bühne alle an der Linie; spiel es ab, um das Laufen zu sehen. Die Pfeile bei „Beginn“ und „Ende“ verschieben um je eine Zählzeit, wann alle loslaufen und wann sie ankommen. Oben steht, auf welche Zählzeiten gelaufen wird und wie weit der längste Weg ist. Auf der Musikleiste liegt jedes Laufen als blaues Band am Ende des Schritts davor; tippe es an, um es zu öffnen. „Nicht laufen“ nimmt das Laufen zurück; dann wechseln alle wieder, wenn der Schritt beginnt.',
  },
  ways: {
    title: 'Wege',
    text: '„Weg“ zeigt die Wege in den Schritt hinein; sie liegen im Schritt davor. Halte einen Platz und zeichne seinen Weg: Nur die Zeit des Laufens spielt dabei langsam, der Weg beginnt dort, wo der Platz vor dem Laufen steht, und kommt am Ende des Laufens an, auch wenn du früher loslässt. Steht die Musik woanders, springen alle zuerst an den Anfang ihres Wegs; halte den Platz dann noch einmal. Der Weg wird weich geglättet. Jeder gewählte Platz zeigt Punkte auf seinem Weg; ziehe einen, um den Weg zu biegen. „Weg gerade“ macht die Wege der gewählten Plätze oder aller wieder gerade. Die Leiste darunter wechselt zu den Wegen in die anderen Schritte und zum Schluss.',
  },
  facing: {
    title: 'Blick und Plätze',
    text: 'Unter „Mehr“ wählst du den Blick der gewählten Plätze, wenn der Schritt beginnt. „Wer steht hier“ zeigt, wer den gewählten Platz tanzt, und tauscht ihn mit jemand anderem aus der Gruppe.',
  },
  check: {
    title: 'Grenzen prüfen',
    text: 'Gelb gestrichelte Grenzen hat die App nach einer neuen Musikfassung nur geschätzt. Hör sie dir an und tippe „Passt“ oder verschiebe sie mit den Pfeilen.',
  },
  songs: {
    title: 'Songs',
    text: 'Tippe einen Song in der Musikspur an, um ihn zuzuschneiden oder an der Linie zu teilen. „Takt“ öffnet seine Zählzeiten. Unter „Mehr“ benennst du ihn, ersetzt ihn durch eine neue Datei oder entfernst ihn. Das Noten-Symbol links öffnet die Liste der Songs: Reihenfolge, Entfernen und Einfügen.',
  },
  beat: {
    title: 'Takt',
    text: 'Die Zählzeiten eines Songs erkennt die App aus der Musik. Sitzen sie daneben, tippe den Song an und dann „Takt“. Dort sind die Zählzeiten immer zu sehen, und die Linie rastet auf jeden Schlag ein. „Klick“ lässt beim Abspielen jede Zählzeit hören, die 1 höher – so hörst du, ob sie passen. Stelle die Linie auf die echte 1 und tippe „Takt 1 setzen“, oder schiebe die 1 mit den Pfeilen um eine Zählzeit. Läuft der Takt später davon, stelle die Linie auf eine spätere 1 und tippe „Auch hier Takt 1“: Das Tempo passt sich an, die erste 1 bleibt. Unter „Mehr“ helfen „Halb so schnell“ und „Doppelt so schnell“, wenn doppelt oder halb so schnell gezählt wird; „Wie erkannt“ nimmt alles zurück. Das gilt für alle.',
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
  loose: {
    title: 'Schritte ohne Musik',
    text: 'Schneidest du Musik weg oder entfernst einen Song, bleiben die Schritte darauf erhalten. Ein gelb gestrichelter Kasten in der Schrittspur zeigt, wo ihre Musik war. Tippe ihn an: „Zurückholen“ nimmt die Musik wieder dazu, „Einzeln …“ zeigt jeden Schritt für sich, „Löschen“ entfernt sie.',
  },
  videos: {
    title: 'Trainervideos',
    text: 'Unter den drei Punkten lädst du mit „Video hinzufügen“ eines oder mehrere Videos hoch. Die App sucht die Musik im Ton des Videos und legt es an die passende Stelle. Tippe ein Video in der Videospur an: Oben läuft dann dieses Video, „Bevorzugen“ zeigt es bei seinen Schritten vor den anderen Videos, „Löschen“ entfernt es.',
  },
  videoList: {
    title: 'Alle Videos',
    text: 'Das Videosymbol vor der Videospur öffnet die Liste aller Videos. Ein Video auf der Musik springt beim Antippen an seine Stelle. Videos ohne Stelle – Musik nicht gefunden, weggeschnitten oder Song entfernt – legst du mit „Prüfen“ an die Linie oder löschst sie.',
  },
  videoCheck: {
    title: 'Video prüfen',
    text: 'Ist die Stelle unsicher oder die Musik nicht gefunden, steht das oben in Gelb. „Prüfen“ zeigt das Video groß: Hör mit „Videoton“ mit, ob Video und Musik gleich klingen, und verschiebe es fein mit den Knöpfen. „Ab hier“ legt den Anfang des Videos an die Linie, „Passt“ übernimmt die Stelle.',
  },
  undo: {
    title: 'Rückgängig',
    text: 'Nach jeder größeren Änderung steht oben, was passiert ist. „Rückgängig“ nimmt sie zurück, bis du die nächste Änderung machst.',
  },
  saved: {
    title: 'Speichern',
    text: 'Alles wird von selbst gespeichert; oben neben dem Fragezeichen steht „Gespeichert“. Steht dort „Nicht gespeichert“, tippe darauf, um es noch einmal zu versuchen.',
  },
  more: {
    title: 'Verlauf und Einstellungen',
    text: 'Die drei Punkte öffnen „Auf Zählzeit einrasten“, „Video hinzufügen“, den Verlauf mit allen gespeicherten Fassungen und die Einstellungen des Tanzes.',
  },
  countSnap: {
    title: 'Auf Zählzeit einrasten',
    text: 'Unter den drei Punkten schaltest du „Auf Zählzeit einrasten“ ein. Dann zeigt die Musikspur jede Zählzeit, die „1“ jedes Achters kräftiger, und die Linie springt beim Loslassen und beim Anhalten auf die nächste Zählzeit. Das gilt nur auf diesem Gerät. Neue Schritte und ihre Enden rasten ohnehin immer auf die nächste Zählzeit ein, sofern die Musik Zählzeiten hat.',
  },
} as const;
