import { websiteAddressOf } from '@/lib/publish-copy';
import { MONITOR_PATH, QR_LIVE_PATH } from './live-direction-copy';

const MONITOR_ADDRESS = websiteAddressOf(MONITOR_PATH);
const LIVE_ADDRESS = websiteAddressOf(QR_LIVE_PATH);

export const LIVE_DIRECTION_HELP_SPOTS = {
  stage: 'help-live-direction-stage',
  order: 'help-live-direction-order',
} as const;

export const LIST_HELP_COPY = {
  list: {
    title: 'Welche Abende hier stehen',
    text: 'Oben steht der Abend, der gerade live läuft. Darunter die kommenden Veranstaltungen, die nächste zuerst, danach vergangene.',
    states:
      '„Bereit“ geht live, „Nur Probelauf“ ist noch in Vorbereitung, „Noch kein Ablauf“ hat keinen Auftritt im Ablauf.',
  },
  trial: {
    title: 'Probelauf',
    text: 'Ein Probelauf spielt den Abend komplett durch. Nur wer Live-Regie führen darf, sieht ihn; Benachrichtigungen gehen nur an dich. Ist er beendet, startet „Probelauf“ unter „Mehr“ einen neuen von vorn.',
  },
  qr: {
    title: 'QR-Code drucken',
    text: 'Oben rechts druckst du den QR-Code für die Gäste. Er führt immer zur selben Adresse und zeigt dort den Abend, der gerade läuft – einmal drucken reicht für alle Abende.',
  },
} as const;

export const DESK_HELP_COPY = {
  stage: {
    title: 'Stand, Jetzt und Als Nächstes',
    text: 'Die Zeile über „Jetzt“ zeigt, ob der Abend live oder als Probelauf läuft, welcher Auftritt gerade dran ist und einen Balken je Auftritt.',
    cards:
      '„Jetzt“ steht groß für den Auftritt auf der Bühne. „Als Nächstes“ zeigt den folgenden Auftritt und, ob seine Gruppe schon zum Aufstellen gerufen ist.',
  },
  start: {
    title: 'Live starten',
    text: 'Vor dem Start steht unter „Als Erstes“ der erste Auftritt. „Live starten“ beginnt den Abend mit noch niemandem auf der Bühne; die erste Gruppe bekommt dabei ihren Aufstellen-Ruf, und alle, die die Veranstaltung sehen, erfahren, dass sie live ist. Beides geht erst nach 10 Sekunden raus – nimmt „Zurück“ den Start vorher zurück, geht nichts raus.',
    one: 'Es kann immer nur ein Abend live sein. „Probelauf“ geht immer, auch neben einem Abend, der live ist.',
  },
  next: {
    title: 'Weiter und Zurück',
    text: '„Weiter“ holt den Auftritt auf die Bühne, der auf dem Knopf steht. Darunter steht, wer danach zum Aufstellen gerufen wird. Beim letzten Auftritt heißt der Knopf „Ende des Abends“. „Zurück“ nimmt den letzten Schritt zurück.',
    devices:
      'Mehrere Geräte können gleichzeitig Regie führen und zeigen immer denselben Stand. Tippen zwei gleichzeitig auf „Weiter“, geht es nur einen Schritt weiter.',
  },
  calls: {
    title: 'Aufstellen',
    text: 'Ein Aufstellen-Ruf wartet zehn Sekunden, bevor er rausgeht; so lange zählt „Als Nächstes“ herunter. Stimmt er dann nicht mehr – etwa nach „Zurück“ –, geht er gar nicht raus. Ein Ablaufpunkt ruft niemanden.',
    mark: 'Im Ablauf trägt nur der nächste Auftritt das Zeichen für den Ruf.',
  },
  moves: {
    title: 'Ablauf ändern',
    text: 'Solange der Abend läuft, tippst du beim Ablauf auf „Bearbeiten“ und ziehst kommende Auftritte am Griff an eine neue Stelle; „Fertig“ sperrt den Ablauf wieder. Beim Ziehen siehst du, ob an der Stelle ein Konflikt entsteht – verschieben geht trotzdem.',
    real: 'Jede Änderung gilt für den echten Ablauf: im Ablauf der Planer, auf dem Live-Link und auf allen Handys. Gruppen, deren Nummer sich ändert, bekommen nach zehn Sekunden „Reihenfolge geändert“.',
    out: 'Das Kreuz nimmt einen Auftritt aus dem Ablauf, etwa wenn er ausfällt. Direkt danach kannst du es rückgängig machen. „Hinzufügen“ holt einen vorhandenen Auftritt ans Ende des Ablaufs.',
    played:
      'Gelaufene Auftritte sind oben zusammengeklappt; ein Tipp klappt sie auf. Was gelaufen ist oder gerade auf der Bühne steht, bleibt an seinem Platz.',
  },
  monitors: {
    title: 'Monitore',
    text: `Ein Monitor hinter der Bühne zeigt den Abend groß an, ganz ohne Anmeldung. Öffne auf dem Gerät ${MONITOR_ADDRESS} und gib den Code, der dort steht, unter „Monitor verbinden“ ein.`,
    find: 'Wie viele Monitore verbunden sind, steht rechts in der Zeile über „Jetzt“. Ein Tipp darauf – oder „Monitore“ unter „Mehr“ – führt zu den Monitoren.',
    ends: 'Ein Monitor bleibt verbunden, bis der Abend endet oder du ihn trennst.',
  },
  more: {
    title: 'Mehr',
    text: 'Unter „Mehr“ oben rechts liegen „Monitore“, „QR-Code drucken“ und, solange der Abend läuft, „Live beenden“. Nach einem beendeten Probelauf startet dort „Probelauf“ einen neuen.',
    end: '„Live beenden“ beendet den Abend sofort. Nicht gelaufene Auftritte bleiben offen. „Zurück“ öffnet den Abend wieder.',
  },
} as const;

export const ADD_HELP_COPY = {
  add: {
    title: 'Auftritt hinzufügen',
    text: 'Hier stehen die Auftritte und Ablaufpunkte, die gerade nicht im Ablauf sind. Ein Tipp setzt sie ans Ende des Ablaufs; in der Live-Regie ziehst du sie dann an die richtige Stelle.',
    existing: 'Neue Auftritte legst du nicht hier an, sondern vorher im Ablauf.',
  },
} as const;

export const MONITORS_HELP_COPY = {
  connect: {
    title: 'Monitor verbinden',
    text: `Öffne auf dem Monitor ${MONITOR_ADDRESS}. Dort steht ein Code aus sechs Zeichen; gib ihn hier ein. Der Code gilt zehn Minuten.`,
    trial: 'Auch ein Probelauf lässt sich auf einen Monitor bringen.',
  },
  remove: {
    title: 'Monitor trennen',
    text: 'Ein getrennter Monitor zeigt wieder seinen Code. Endet der Abend, werden alle Monitore von selbst getrennt.',
  },
} as const;

export const QR_HELP_COPY = {
  sheet: {
    title: 'Ein QR-Code für alle Abende',
    text: `Der QR-Code führt Gäste zu ${LIVE_ADDRESS}. Dort steht der Abend, der gerade läuft – sonst der heutige Abend oder die nächste Veranstaltung.`,
    print: '„Drucken“ druckt nur das Blatt mit dem Code. Einmal drucken und aufhängen reicht.',
  },
} as const;
