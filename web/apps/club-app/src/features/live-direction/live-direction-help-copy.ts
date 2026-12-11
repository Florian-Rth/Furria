import { websiteAddressOf } from '@/lib/publish-copy';
import { MONITOR_PATH, QR_LIVE_PATH } from './live-direction-copy';

const MONITOR_ADDRESS = websiteAddressOf(MONITOR_PATH);
const LIVE_ADDRESS = websiteAddressOf(QR_LIVE_PATH);

export const LIVE_DIRECTION_HELP_SPOTS = {
  order: 'help-live-direction-order',
  monitors: 'help-live-direction-monitors',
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
    text: 'Ein Probelauf spielt den Abend komplett durch. Nur wer Live-Regie führen darf, sieht ihn; Benachrichtigungen gehen nur an dich. Ist er beendet, startet „Probelauf“ oben einen neuen von vorn.',
  },
  qr: {
    title: 'QR-Code drucken',
    text: 'Oben rechts druckst du den QR-Code für die Gäste. Er führt immer zur selben Adresse und zeigt dort den Abend, der gerade läuft – einmal drucken reicht für alle Abende.',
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
  calls: {
    title: 'Aufstellen',
    text: '„Als Nächstes“ und „Aufstellen“ zeigen, ob die Gruppe, die als Nächstes auf die Bühne geht, schon gerufen ist. Ein Ablaufpunkt ruft niemanden.',
    effects:
      '„Mit Weiter“ zeigt, was der nächste Tipp auf „Weiter“ auslöst: wer auf die Bühne kommt und welche Gruppe danach ihren Aufstellen-Ruf bekommt.',
  },
  waiting: {
    title: 'Wartende Benachrichtigungen',
    text: 'Aufstellen-Rufe und „Reihenfolge geändert“ warten zehn Sekunden, bevor sie rausgehen. Stimmen sie dann nicht mehr – etwa nach „Zurück“ –, gehen sie gar nicht raus.',
  },
  moves: {
    title: 'Ablauf ändern',
    text: 'Solange der Abend läuft, ziehst du kommende Auftritte am Griff an eine neue Stelle. Beim Ziehen siehst du, ob an der Stelle ein Konflikt entsteht – verschieben geht trotzdem.',
    real: 'Jede Änderung gilt für den echten Ablauf: im Ablauf der Planer, auf dem Live-Link und auf allen Handys. Gruppen, deren Nummer sich ändert, bekommen „Reihenfolge geändert“.',
    out: '„Herausnehmen“ nimmt einen Auftritt aus dem Ablauf, etwa wenn er ausfällt. Direkt danach kannst du es rückgängig machen. „Hinzufügen“ holt einen vorhandenen Auftritt ans Ende des Ablaufs.',
    played: 'Was schon gelaufen ist oder gerade auf der Bühne steht, bleibt an seinem Platz.',
  },
  monitors: {
    title: 'Monitore',
    text: `Ein Monitor hinter der Bühne zeigt den Abend groß an, ganz ohne Anmeldung. Öffne auf dem Gerät ${MONITOR_ADDRESS} und gib den Code, der dort steht, unter „Monitor verbinden“ ein.`,
    ends: 'Ein Monitor bleibt verbunden, bis der Abend endet oder du ihn trennst.',
  },
  end: {
    title: 'Live beenden',
    text: '„Live beenden“ oben beendet den Abend sofort. Nicht gelaufene Auftritte bleiben offen. „Zurück“ öffnet den Abend wieder.',
    qr: 'Oben rechts druckst du auch hier den QR-Code für die Gäste.',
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
