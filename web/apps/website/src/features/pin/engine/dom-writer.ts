import type { PinSectionId } from '../pin-sections';

export type PinRootVariable =
  | '--pin-load'
  | '--pin-reveal'
  | '--pin-dock-h'
  | '--pin-top-h'
  | '--pin-scrim';

export type PinConsumerVariable =
  | '--pin-shot-p'
  | '--pin-chapter-p'
  | '--pin-veil'
  | '--pin-gate-p'
  | '--pin-auto'
  | '--pin-gate-dim';

export const PIN_GATE_COUNTER_KEY = 'gate-counter';

export type PinRootData = 'pinScrim' | 'pinPrograms' | 'pinExploreTouched' | 'pinFilm';

export type LabelAnchor = 'start' | 'end' | 'below';

const ANCHOR_SHIFT: Record<LabelAnchor, string> = {
  start: 'translate(0, -50%)',
  end: 'translate(-100%, -50%)',
  below: 'translate(-50%, 0)',
};

interface LabelState {
  element: HTMLElement;
  width: number;
  transform: string;
  opacity: number;
}

export interface DomWriter {
  registerRoot: (element: HTMLElement) => () => void;
  registerSection: (id: PinSectionId, element: HTMLElement) => () => void;
  registerText: (key: string, element: HTMLElement) => () => void;
  registerProgress: (element: HTMLElement) => () => void;
  registerVar: (name: PinConsumerVariable, element: HTMLElement) => () => void;
  setVar: (name: PinConsumerVariable, value: number) => void;
  setRoot: (name: PinRootVariable, value: number) => void;
  setRootData: (key: PinRootData, value: string) => void;
  setSection: (id: PinSectionId, progress: number, present: boolean) => void;
  setText: (key: string, text: string) => boolean;
  registerLabel: (key: string, element: HTMLElement) => () => void;
  labelWidth: (key: string) => number;
  resetLabelWidths: () => void;
  setLabel: (key: string, x: number, y: number, opacity: number, anchor: LabelAnchor) => void;
}

const PRECISION = 10000;

const VAR_PRECISION = 1000;

const rounded = (value: number): number => Math.round(value * PRECISION) / PRECISION;

export const createDomWriter = (): DomWriter => {
  const roots = new Set<HTMLElement>();
  const rootValues = new Map<PinRootVariable, number>();
  const rootData = new Map<PinRootData, string>();
  const sections = new Map<PinSectionId, HTMLElement>();
  const sectionValues = new Map<PinSectionId, number>();
  const sectionPresence = new Map<PinSectionId, boolean>();
  const texts = new Map<string, HTMLElement>();
  const textValues = new Map<string, string>();
  const progressBars = new Set<HTMLElement>();
  const labels = new Map<string, LabelState>();
  let progressValue = -1;
  const consumers = new Map<PinConsumerVariable, Set<HTMLElement>>();
  const consumerValues = new Map<PinConsumerVariable, number>();

  const writeRoot = (element: HTMLElement, name: PinRootVariable, value: number): void => {
    element.style.setProperty(name, String(value));
  };

  return {
    registerRoot: (element) => {
      roots.add(element);
      for (const [name, value] of rootValues) {
        writeRoot(element, name, value);
      }
      for (const [key, value] of rootData) {
        element.dataset[key] = value;
      }
      return () => {
        roots.delete(element);
      };
    },
    registerSection: (id, element) => {
      sections.set(id, element);
      sectionValues.delete(id);
      sectionPresence.delete(id);
      return () => {
        sections.delete(id);
      };
    },
    registerText: (key, element) => {
      texts.set(key, element);
      textValues.delete(key);
      return () => {
        texts.delete(key);
      };
    },
    registerProgress: (element) => {
      progressBars.add(element);
      element.setAttribute('aria-valuenow', String(Math.max(0, progressValue)));
      return () => {
        progressBars.delete(element);
      };
    },
    setRoot: (name, value) => {
      const next = rounded(value);
      if (rootValues.get(name) === next) {
        return;
      }
      rootValues.set(name, next);
      for (const element of roots) {
        writeRoot(element, name, next);
      }
      if (name === '--pin-load') {
        const percent = Math.round(next * 10) * 10;
        if (percent !== progressValue) {
          progressValue = percent;
          for (const bar of progressBars) {
            bar.setAttribute('aria-valuenow', String(percent));
          }
        }
      }
    },
    registerVar: (name, element) => {
      const elements = consumers.get(name) ?? new Set<HTMLElement>();
      consumers.set(name, elements);
      elements.add(element);
      const value = consumerValues.get(name);
      if (value !== undefined) {
        element.style.setProperty(name, String(value));
      }
      return () => {
        elements.delete(element);
      };
    },
    setVar: (name, value) => {
      const next = Math.round(value * VAR_PRECISION) / VAR_PRECISION;
      if (consumerValues.get(name) === next) {
        return;
      }
      consumerValues.set(name, next);
      for (const element of consumers.get(name) ?? []) {
        element.style.setProperty(name, String(next));
      }
    },
    setRootData: (key, value) => {
      if (rootData.get(key) === value) {
        return;
      }
      rootData.set(key, value);
      for (const element of roots) {
        element.dataset[key] = value;
      }
    },
    setSection: (id, progress, present) => {
      const element = sections.get(id);
      if (element === undefined) {
        return;
      }
      const next = rounded(progress);
      if (sectionValues.get(id) !== next) {
        sectionValues.set(id, next);
        element.style.setProperty('--beat-p', String(next));
      }
      if (sectionPresence.get(id) !== present) {
        sectionPresence.set(id, present);
        element.dataset.present = present ? 'true' : 'false';
      }
    },
    registerLabel: (key, element) => {
      labels.set(key, { element, width: 0, transform: '', opacity: -1 });
      return () => {
        labels.delete(key);
      };
    },
    labelWidth: (key) => {
      const label = labels.get(key);
      if (label === undefined) {
        return 0;
      }
      if (label.width <= 0) {
        label.width = label.element.offsetWidth;
      }
      return label.width;
    },
    resetLabelWidths: () => {
      for (const label of labels.values()) {
        label.width = 0;
      }
    },
    setLabel: (key, x, y, opacity, anchor) => {
      const label = labels.get(key);
      if (label === undefined) {
        return;
      }
      const shown = Math.round(Math.min(1, Math.max(0, opacity)) * 100) / 100;
      if (shown !== label.opacity) {
        label.opacity = shown;
        label.element.style.opacity = String(shown);
        label.element.style.visibility = shown > 0 ? 'visible' : 'hidden';
      }
      if (shown <= 0) {
        return;
      }
      const transform = `translate3d(${Math.round(x * 2) / 2}px, ${Math.round(y * 2) / 2}px, 0) ${ANCHOR_SHIFT[anchor]}`;
      if (transform !== label.transform) {
        label.transform = transform;
        label.element.style.transform = transform;
      }
    },
    setText: (key, text) => {
      const element = texts.get(key);
      if (element === undefined) {
        return false;
      }
      if (textValues.get(key) !== text) {
        textValues.set(key, text);
        element.textContent = text;
      }
      return true;
    },
  };
};
