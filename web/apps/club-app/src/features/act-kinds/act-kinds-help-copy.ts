export const ACT_KINDS_HELP_SPOTS = {
  fromGroupKinds: 'help-act-kinds-from-group-kinds',
  own: 'help-act-kinds-own',
  spread: 'help-act-kind-spread',
} as const;

export const ACT_KINDS_HELP_COPY = {
  list: {
    title: 'Arten der Sessionsauftritte',
    text: 'Jeder Sessionsauftritt einer Gruppe hat die Gruppenart seiner Gruppe als Art. Ablaufpunkte ohne Gruppe bekommen eine Art aus dieser Liste oder keine.',
  },
  fromGroupKinds: {
    title: 'Aus Gruppenarten',
    text: 'Jede Gruppenart ist eine Art. Ihr Name kommt aus der Gruppenverwaltung und ändert sich mit ihr, archiviert wird sie mit ihrer Gruppenart.',
  },
  own: {
    title: 'Eigene Arten',
    text: 'Für Ablaufpunkte ohne Gruppe legst du eigene Arten an, etwa Rede oder Ehrung. Mit „Neue Art“ oben kommt eine dazu.',
    archive:
      'Eine eigene Art lässt sich archivieren, solange kein Auftritt der laufenden oder kommenden Session sie hat. Unter „Archiv“ holst du sie zurück.',
  },
  spread: {
    title: 'Nicht hintereinander',
    text: 'Bei „Muss“ stehen zwei Auftritte dieser Art in keinem Ablauf direkt hintereinander, bei „Möglichst“ nur, wenn es nicht anders passt.',
    evening:
      'Das gilt in jedem Ablauf. Für einen einzelnen Abend setzt du es im Ablauf unter „Wünsche“ › „Für den ganzen Abend“ mit „Heute aus“ aus.',
  },
  editorName: {
    title: 'Name',
    text: 'Eine Art aus einer Gruppenart heißt wie ihre Gruppenart. Umbenennen geht nur in der Gruppenverwaltung.',
  },
} as const;
